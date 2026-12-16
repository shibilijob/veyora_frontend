import { apiClient } from "./axiosInstance";

export const wishlistApi = {
  getWishlist: () => apiClient.get("/wishlist").then((r) => r.data),
  toggleWishlist: (productId) =>
    apiClient.post("/wishlist/toggle", { productId }).then((r) => r.data),
  moveToBag: (productId) =>
    apiClient
      .post(`/wishlist/move-to-bag/${encodeURIComponent(productId)}`)
      .then((r) => r.data),
  clearWishlist: () => apiClient.delete("/wishlist/clear").then((r) => r.data),
};
