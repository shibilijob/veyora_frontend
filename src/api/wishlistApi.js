import { accountRequest } from "./accountRequest.js";

export const wishlistApi = {
  getWishlist: () => accountRequest("get", "/wishlist"),
  toggleWishlist: (productId) =>
    accountRequest("post", "/wishlist/toggle", { productId }),
  moveToBag: (productId) =>
    accountRequest("post", `/wishlist/move-to-bag/${encodeURIComponent(productId)}`),
  clearWishlist: () => accountRequest("delete", "/wishlist/clear"),
};
