import { orderApi } from "../api/orderApi.js";

export async function createOrder(orderPayload) {
  const res = await orderApi.createOrder(orderPayload);
  return res.data;
}

export async function getMyOrders() {
  const res = await orderApi.getMyOrders();
  return Array.isArray(res?.data) ? res.data : [];
}

export async function getOrderById(orderId) {
  const res = await orderApi.getOrderById(orderId);
  return res.data;
}

export async function cancelOrder(orderId) {
  const res = await orderApi.cancelOrder(orderId);
  return res.data;
}
