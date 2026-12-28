import { accountRequest } from "./accountRequest.js";

export const cartApi = {
  getCart: () => accountRequest("get", "/cart"),
  addToCart: (productId, quantity = 1) =>
    accountRequest("post", "/cart/add", { productId, quantity }),
  mergeCart: (payload) =>
    accountRequest("post", "/cart/merge", payload),
  updateItemQuantity: (productId, quantity) =>
    accountRequest("patch", `/cart/item/${encodeURIComponent(productId)}`, { quantity }),
  removeItem: (productId) =>
    accountRequest("delete", `/cart/item/${encodeURIComponent(productId)}`),
  clearCart: () => accountRequest("delete", "/cart/clear"),
};
