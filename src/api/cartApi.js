import { apiClient } from "./axiosInstance";

export const cartApi = {
  getCart: () => apiClient.get("/cart").then((r) => r.data),
  addToCart: (productId, quantity = 1) =>
    apiClient.post("/cart/add", { productId, quantity }).then((r) => r.data),
  mergeCart: (items) =>
    apiClient.post("/cart/merge", { items }).then((r) => r.data),
  updateItemQuantity: (productId, quantity) =>
    apiClient
      .patch(`/cart/item/${encodeURIComponent(productId)}`, { quantity })
      .then((r) => r.data),
  removeItem: (productId) =>
    apiClient.delete(`/cart/item/${encodeURIComponent(productId)}`).then((r) => r.data),
  clearCart: () => apiClient.delete("/cart/clear").then((r) => r.data),
};
