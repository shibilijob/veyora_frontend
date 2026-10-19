import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getProducts } from "../services/catalogService";

const products = getProducts();
const productIds = new Set(products.map((product) => product.id));
const validCart = (cart) =>
  Array.isArray(cart)
    ? cart.filter((line) => {
        const product = products.find((item) => item.id === line?.productId);
        return (
          line &&
          typeof line.key === "string" &&
          product &&
          Number.isInteger(line.quantity) &&
          line.quantity > 0 &&
          line.quantity <= product.stock &&
          typeof line.variant === "string" &&
          (!product.variants?.length || product.variants.includes(line.variant))
        );
      })
    : [];
const validWishlist = (wishlist) =>
  Array.isArray(wishlist)
    ? wishlist.filter((id) => typeof id === "string" && productIds.has(id))
    : [];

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

export const useShopStore = create(
  persist(
    (set, get) => ({
      cart: [],
      wishlist: [],
      addToCart: (product, variant, quantity = 1) =>
        set((state) => {
          if (!product.stock) return state;
          const key = `${product.id}:${variant || ""}`;
          const existing = state.cart.find((line) => line.key === key);
          const stock = product.stock;
          return {
            cart: existing
              ? state.cart.map((line) =>
                  line.key === key
                    ? {
                        ...line,
                        quantity: Math.min(stock, line.quantity + quantity),
                      }
                    : line,
                )
              : [
                  ...state.cart,
                  {
                    key,
                    productId: product.id,
                    variant: variant || "",
                    quantity: Math.max(1, Math.min(stock, quantity)),
                  },
                ],
          };
        }),
      updateQuantity: (key, quantity) =>
        set((state) => {
          const line = state.cart.find((item) => item.key === key);
          const stock =
            products.find((product) => product.id === line?.productId)?.stock ||
            0;
          return {
            cart:
              quantity < 1 || stock === 0
                ? state.cart.filter((item) => item.key !== key)
                : state.cart.map((item) =>
                    item.key === key
                      ? { ...item, quantity: Math.min(stock, quantity) }
                      : item,
                  ),
          };
        }),
      removeFromCart: (key) =>
        set((state) => ({
          cart: state.cart.filter((line) => line.key !== key),
        })),
      clearCart: () => set({ cart: [] }),
      toggleWishlist: (id) =>
        set((state) => ({
          wishlist: state.wishlist.includes(id)
            ? state.wishlist.filter((item) => item !== id)
            : [...state.wishlist, id],
        })),
      removeFromWishlist: (id) =>
        set((state) => ({
          wishlist: state.wishlist.filter((item) => item !== id),
        })),
      cartCount: () => get().cart.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: () =>
        get().cart.reduce(
          (sum, line) =>
            sum +
            (products.find((product) => product.id === line.productId)?.price ||
              0) *
              line.quantity,
          0,
        ),
    }),
    {
      name: "veyora-shop-v1",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({ cart: state.cart, wishlist: state.wishlist }),
      migrate: (persisted) => ({
        cart: validCart(persisted?.cart),
        wishlist: validWishlist(persisted?.wishlist),
      }),
      merge: (persisted, current) => ({
        ...current,
        cart: validCart(persisted?.cart),
        wishlist: validWishlist(persisted?.wishlist),
      }),
    },
  ),
);

export const useCartStore = useShopStore;
