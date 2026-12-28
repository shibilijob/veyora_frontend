import { accountRequest } from "./accountRequest.js";

export const orderApi = {
  createOrder: ({ idempotencyKey, ...payload }) =>
    accountRequest("post", "/order", payload, { headers: { "Idempotency-Key": idempotencyKey } }),
  getMyOrders: () => accountRequest("get", "/order/my-orders"),
  getOrderById: (id) =>
    accountRequest("get", `/order/${encodeURIComponent(id)}`),
  cancelOrder: (id) =>
    accountRequest("patch", `/order/${encodeURIComponent(id)}/cancel`),
};
