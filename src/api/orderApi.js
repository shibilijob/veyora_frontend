import { apiClient } from "./axiosInstance";

export const orderApi = {
  createOrder: (payload) =>
    apiClient.post("/order", payload).then((r) => r.data),
  getMyOrders: () => apiClient.get("/order/my-orders").then((r) => r.data),
  getOrderById: (id) =>
    apiClient.get(`/order/${encodeURIComponent(id)}`).then((r) => r.data),
  cancelOrder: (id) =>
    apiClient.patch(`/order/${encodeURIComponent(id)}/cancel`).then((r) => r.data),
};
