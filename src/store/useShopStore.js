import { createStore } from "zustand/vanilla";
import { useScopedStore } from "./context.js";
import { persist, createJSONStorage } from "zustand/middleware";
import { cartApi as cartClient } from "../api/cartApi.js";
import { wishlistApi as wishlistClient } from "../api/wishlistApi.js";
import { getProductBySlug, normalizeProduct } from "../services/catalogService.js";

const safeStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch {
      /* Storage can be unavailable in private contexts. */
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* Ignore unavailable storage. */
    }
  },
};

function mapRemoteCartItems(remoteCart, previousCart = []) {
  const variantByProductId = new Map(
    previousCart.map((line) => [line.productId, line.variant || ""])
  );
  const items = Array.isArray(remoteCart?.items) ? remoteCart.items : [];
  return items
    .map((item) => {
      const product = normalizeProduct(item.product);
      if (!product) return null;
      const variant = variantByProductId.get(product.id) || "";
      return {
        key: `${product.id}:${variant}`,
        lineId: item._id,
        productId: product.id,
        variant,
        quantity: item.quantity,
        product,
      };
    })
    .filter(Boolean);
}

function mapRemoteWishlist(remoteWishlist) {
  const products = Array.isArray(remoteWishlist?.products)
    ? remoteWishlist.products.map(normalizeProduct).filter(Boolean)
    : [];
  return {
    wishlist: products.map((p) => p.id),
    wishlistItems: products,
  };
}

const isValidGuestLine = (line) =>
  line &&
  typeof line.key === "string" &&
  typeof line.productId === "string" &&
  Number.isSafeInteger(line.quantity) &&
  line.quantity > 0;

function requireSynced(state, auth) {
  const user = auth.getState().user;
  if (user && (state.syncing || state.pending.some((entry) => entry.userId === user.id))) {
    throw new Error("Please finish syncing your bag before making changes.");
  }
}

export const useShopStore = (selector) => useScopedStore("shop", selector);

export const createShopStore = (auth, cartApi = cartClient, wishlistApi = wishlistClient) => createStore(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      wishlistItems: [],
      pending: [],
      guestId: null,
      syncNotice: null,
      syncing: false,
      syncError: null,

      // Recheck persisted guest prices and stock without overwriting edits made in flight.
      refreshGuestItems: async () => {
        const items = [...get().cart.map((line) => line.product), ...get().wishlistItems];
        const slugs = [...new Set(items.map((item) => item?.slug).filter(Boolean))];
        if (!slugs.length) return;
        const fresh = new Map();
        await Promise.all(slugs.map(async (slug) => {
          try {
            fresh.set(slug, await getProductBySlug(slug));
          } catch (error) {
            if (error.status === 404) fresh.set(slug, null);
          }
        }));
        if (auth.getState().isAuthenticated) return;
        const update = (item) => fresh.has(item?.slug) ? fresh.get(item.slug) : item;
        set((state) => {
          const wishlistItems = state.wishlistItems.map(update).filter(Boolean);
          const removed = state.wishlistItems.filter((item) => !update(item)).map((item) => item.id);
          return {
            cart: state.cart.flatMap((line) => {
              const product = update(line.product);
              return product ? [{ ...line, product }] : [];
            }),
            wishlistItems,
            wishlist: state.wishlist.filter((id) => !removed.includes(id)),
          };
        });
      },

      syncOnLogin: async () => {
        const { user } = auth.getState();
        if (!user || get().syncing) return;
        const { cart, wishlist, pending, guestId } = get();
        if (cart.some((line) => line.lineId)) return get().syncFromBackend();
        if (cart.length || wishlist.length) {
          // Persist only product IDs and quantities while the transfer is unconfirmed.
          const transfer = {
            userId: user.id, mergeId: guestId || crypto.randomUUID(),
            items: cart.map(({ productId, quantity }) => ({ productId, quantity })),
            wishlist,
          };
          set({ pending: [...pending, transfer], guestId: null, cart: [], wishlist: [], wishlistItems: [] });
        }
        return get().syncFromBackend(cart);
      },

      syncFromBackend: async (previous) => {
        const { user, generation } = auth.getState();
        if (!user || get().syncing) return;
        const current = () => auth.getState().generation === generation;
        const transfers = get().pending.filter((item) => item.userId === user.id);
        set({ syncing: true, syncError: null });
        try {
          let adjusted = false;
          let mergedCart;
          for (const transfer of transfers) {
            const result = await cartApi.mergeCart(transfer);
            if (!current()) return;
            adjusted ||= result.data.adjusted;
            if (Array.isArray(result.data.items)) mergedCart = result;
          }
          const [cartRes, wishlistRes] = await Promise.all([mergedCart ?? cartApi.getCart(), wishlistApi.getWishlist()]);
          if (!current()) return;
          set({
            cart: mapRemoteCartItems(cartRes.data, Array.isArray(previous) ? previous : get().cart),
            ...mapRemoteWishlist(wishlistRes.data),
            pending: get().pending.filter((item) => !transfers.includes(item)),
            syncing: false,
            syncNotice: adjusted ? "Some guest items were unavailable. Please review your bag and wishlist." : null,
          });
        } catch (err) {
          if (current()) set({
            syncing: false,
            syncError: err?.message || "Failed to sync your bag and wishlist.",
          });
        }
      },

      clearAfterOrder: () => set({ cart: [] }),

      clearOnLogout: () => {
        set({
          syncing: false,
          guestId: null,
          syncNotice: null,
          cart: [],
          wishlist: [],
          wishlistItems: [],
          syncError: null,
        });
      },

      addToCart: async (product, variant = "", quantity = 1) => {
        requireSynced(get(), auth);
        if (!product || !product.stock || !Number.isSafeInteger(quantity) || quantity < 1) return;
        const productId = product.id || product._id;
        const key = `${productId}:${variant || ""}`;

        if (auth.getState().isAuthenticated) {
          const res = await cartApi.addToCart(productId, quantity);
          const mapped = mapRemoteCartItems(res.data, [
            ...get().cart,
            { productId, variant: variant || "" },
          ]);
          set({ cart: mapped, syncError: null });
          return;
        }

        set((state) => {
          const existing = state.cart.find((line) => line.key === key);
          const stock = product.stock;
          return {
            guestId: crypto.randomUUID(),
            cart: existing
              ? state.cart.map((line) =>
                  line.key === key
                    ? {
                        ...line,
                        quantity: Math.min(stock, line.quantity + quantity),
                        product,
                      }
                    : line
                )
              : [
                  ...state.cart,
                  {
                    key,
                    productId,
                    variant: variant || "",
                    quantity: Math.max(1, Math.min(stock, quantity)),
                    product,
                  },
                ],
          };
        });
      },

      updateQuantity: async (key, quantity) => {
        requireSynced(get(), auth);
        if (quantity === 0) return get().removeFromCart(key);
        if (!Number.isSafeInteger(quantity) || quantity < 1) return;
        const line = get().cart.find((item) => item.key === key);
        if (!line) return;

        if (auth.getState().isAuthenticated) {
          const res = await cartApi.updateItemQuantity(line.productId, quantity);
          set({
            cart: mapRemoteCartItems(res.data, get().cart),
            syncError: null,
          });
          return;
        }

        set((state) => {
          const stock = line.product?.stock ?? 0;
          return {
            cart:
              quantity < 1 || stock === 0
                ? state.cart.filter((item) => item.key !== key)
                : state.cart.map((item) =>
                    item.key === key
                      ? { ...item, quantity: Math.min(stock, quantity) }
                      : item
                  ),
          };
        });
      },

      removeFromCart: async (key) => {
        requireSynced(get(), auth);
        const line = get().cart.find((item) => item.key === key);
        if (!line) return;

        if (auth.getState().isAuthenticated) {
          const res = await cartApi.removeItem(line.productId);
          set({
            cart: mapRemoteCartItems(res.data, get().cart),
            syncError: null,
          });
          return;
        }

        set((state) => ({
          cart: state.cart.filter((item) => item.key !== key),
        }));
      },

      clearCart: async () => {
        requireSynced(get(), auth);
        if (auth.getState().isAuthenticated) {
          try {
            await cartApi.clearCart();
          } catch {
            /* Backend order creation already clears the cart. */
          }
        }
        set({ cart: [] });
      },

      toggleWishlist: async (productOrId) => {
        requireSynced(get(), auth);
        const isObj = typeof productOrId === "object" && productOrId !== null;
        const id = isObj ? productOrId.id || productOrId._id : productOrId;
        if (!id) return;

        if (auth.getState().isAuthenticated) {
          const res = await wishlistApi.toggleWishlist(id);
          set({
            ...mapRemoteWishlist(res.data),
            syncError: null,
          });
          return;
        }

        set((state) => {
          const exists = state.wishlist.includes(id);
          return {
            guestId: crypto.randomUUID(),
            wishlist: exists
              ? state.wishlist.filter((item) => item !== id)
              : [...state.wishlist, id],
            wishlistItems: exists
              ? state.wishlistItems.filter((item) => item.id !== id)
              : isObj
                ? [...state.wishlistItems, productOrId]
                : state.wishlistItems,
          };
        });
      },

      removeFromWishlist: async (id) => {
        requireSynced(get(), auth);
        if (auth.getState().isAuthenticated) {
          if (get().wishlist.includes(id)) {
            const res = await wishlistApi.toggleWishlist(id);
            set({ ...mapRemoteWishlist(res.data), syncError: null });
          }
          return;
        }
        set((state) => ({
          wishlist: state.wishlist.filter((item) => item !== id),
          wishlistItems: state.wishlistItems.filter((item) => item.id !== id),
        }));
      },

      moveWishlistToBag: async (product, variant = "") => {
        requireSynced(get(), auth);
        const productId = product.id || product._id;
        if (auth.getState().isAuthenticated) {
          const res = await wishlistApi.moveToBag(productId);
          const mappedCart = mapRemoteCartItems(res.data.cart, [
            ...get().cart,
            { productId, variant },
          ]);
          const mappedWishlist = mapRemoteWishlist(res.data.wishlist);
          set({
            cart: mappedCart,
            ...mappedWishlist,
            syncError: null,
          });
          return;
        }

        await get().addToCart(product, variant, 1);
        await get().removeFromWishlist(productId);
      },

      cartCount: () => get().cart.reduce((sum, line) => sum + line.quantity, 0),

      subtotal: () =>
        get().cart.reduce(
          (sum, line) => sum + (line.product?.price || 0) * line.quantity,
          0
        ),
    }),
    {
      name: "veyora-shop-v2",
      skipHydration: true,
      version: 2,
      storage: createJSONStorage(() => safeStorage),
      // Signed-in carts and wishlists are restored from Express, never a previous session.
      partialize: (state) => auth.getState().isAuthenticated ? { pending: state.pending } : ({
        pending: state.pending,
        guestId: state.guestId,
        cart: state.cart,
        wishlist: state.wishlist,
        wishlistItems: state.wishlistItems,
      }),
      migrate: (persisted) => ({
        cart: Array.isArray(persisted?.cart)
          ? persisted.cart.filter(isValidGuestLine)
          : [],
        wishlist: Array.isArray(persisted?.wishlist)
          ? persisted.wishlist.filter((id) => typeof id === "string")
          : [],
        wishlistItems: Array.isArray(persisted?.wishlistItems)
          ? persisted.wishlistItems.filter((p) => p && typeof p.id === "string")
          : [],
      }),
      merge: (persisted, current) => ({
        ...current,
        pending: Array.isArray(persisted?.pending) ? persisted.pending.filter((item) =>
          typeof item?.userId === "string" && typeof item.mergeId === "string" &&
          Array.isArray(item.items) && Array.isArray(item.wishlist)) : [],
        guestId: typeof persisted?.guestId === "string" ? persisted.guestId : null,
        cart: Array.isArray(persisted?.cart)
          ? persisted.cart.filter(isValidGuestLine)
          : [],
        wishlist: Array.isArray(persisted?.wishlist)
          ? persisted.wishlist.filter((id) => typeof id === "string")
          : [],
        wishlistItems: Array.isArray(persisted?.wishlistItems)
          ? persisted.wishlistItems.filter((p) => p && typeof p.id === "string")
          : [],
      }),
    }
  )
);

export const useCartStore = useShopStore;
