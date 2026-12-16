import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { cartApi, wishlistApi } from "../api";
import { normalizeProduct } from "../services/catalogService";
import { useAuthStore } from "./useAuthStore";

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
  Number.isInteger(line.quantity) &&
  line.quantity > 0;

export const useShopStore = create(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      wishlistItems: [],
      syncing: false,
      syncError: null,

      syncFromBackend: async () => {
        if (!useAuthStore.getState().isAuthenticated) return;
        set({ syncing: true, syncError: null });
        try {
          const [cartRes, wishlistRes] = await Promise.all([
            cartApi.getCart(),
            wishlistApi.getWishlist(),
          ]);
          const mappedCart = mapRemoteCartItems(cartRes.data, get().cart);
          const mappedWishlist = mapRemoteWishlist(wishlistRes.data);
          set({
            cart: mappedCart,
            ...mappedWishlist,
            syncing: false,
          });
        } catch (err) {
          set({
            syncing: false,
            syncError: err?.message || "Failed to sync your bag and wishlist.",
          });
        }
      },

      syncOnLogin: async () => {
        if (!useAuthStore.getState().isAuthenticated) return;
        set({ syncing: true, syncError: null });
        try {
          const guestCart = get().cart;
          const guestWishlistIds = get().wishlist;

          let cartRes;
          if (guestCart.length > 0) {
            const payload = guestCart.map((line) => ({
              productId: line.productId,
              quantity: line.quantity,
            }));
            cartRes = await cartApi.mergeCart(payload);
          } else {
            cartRes = await cartApi.getCart();
          }

          let wishlistRes = await wishlistApi.getWishlist();
          const serverIds = new Set(
            (wishlistRes?.data?.products || []).map((p) => p._id || p.id)
          );
          for (const guestId of guestWishlistIds) {
            if (!serverIds.has(guestId)) {
              try {
                const toggled = await wishlistApi.toggleWishlist(guestId);
                wishlistRes = { data: toggled.data };
              } catch {
                // Skip unavailable product IDs during wishlist sync
              }
            }
          }

          const mappedCart = mapRemoteCartItems(cartRes.data, guestCart);
          const mappedWishlist = mapRemoteWishlist(wishlistRes.data);
          set({
            cart: mappedCart,
            ...mappedWishlist,
            syncing: false,
          });
        } catch (err) {
          set({
            syncing: false,
            syncError: err?.message || "Failed to sync your account data.",
          });
        }
      },

      clearOnLogout: () => {
        set({
          cart: [],
          wishlist: [],
          wishlistItems: [],
          syncError: null,
        });
      },

      addToCart: async (product, variant = "", quantity = 1) => {
        if (!product || !product.stock) return;
        const productId = product.id || product._id;
        const key = `${productId}:${variant || ""}`;

        if (useAuthStore.getState().isAuthenticated) {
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
        const line = get().cart.find((item) => item.key === key);
        if (!line) return;

        if (useAuthStore.getState().isAuthenticated) {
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
        const line = get().cart.find((item) => item.key === key);
        if (!line) return;

        if (useAuthStore.getState().isAuthenticated) {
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
        if (useAuthStore.getState().isAuthenticated) {
          try {
            await cartApi.clearCart();
          } catch {
            /* Backend order creation already clears the cart. */
          }
        }
        set({ cart: [] });
      },

      toggleWishlist: async (productOrId) => {
        const isObj = typeof productOrId === "object" && productOrId !== null;
        const id = isObj ? productOrId.id || productOrId._id : productOrId;
        if (!id) return;

        if (useAuthStore.getState().isAuthenticated) {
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
        if (useAuthStore.getState().isAuthenticated) {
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
        const productId = product.id || product._id;
        if (useAuthStore.getState().isAuthenticated) {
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
      version: 2,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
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
