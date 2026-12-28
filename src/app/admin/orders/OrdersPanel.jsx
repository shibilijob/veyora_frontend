"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "../../../utils/format";
import { getAdminOrders, updateAdminOrderStatus } from "../../../services/adminService";
import { RevealOnScroll } from "../../../components/common/MotionPrimitives";
import Feedback from "../_components/Feedback";

const NEXT_STATUSES = {
  PROCESSING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
};

const ORDER_STATUSES = [
  "PROCESSING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export default function OrdersPanel() {
  // Shared feedback
  const [busyId, setBusyId] = useState("");
  const [bannerError, setBannerError] = useState("");
  const [bannerSuccess, setBannerSuccess] = useState("");

  // Orders state
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAdminOrders({
      status: orderStatusFilter || undefined,
      limit: 50,
    })
      .then((res) => {
        if (active) {
          setOrders(res.orders);
          setBannerError("");
        }
      })
      .catch((err) => {
        if (active) setBannerError(err?.message || "Failed to load orders.");
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderStatusFilter]);

  const handleOrderStatus = async (orderId, nextStatus) => {
    setBusyId(orderId);
    setBannerError("");
    setBannerSuccess("");
    try {
      const updated = await updateAdminOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? updated : o)),
      );
      setBannerSuccess(
        `Order #${orderId.slice(-8).toUpperCase()} updated to ${updated.orderStatus}.`,
      );
    } catch (err) {
      setBannerError(err?.message || "Could not update order status.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <>
      <section className="section pt-2">
        <Feedback bannerError={bannerError} bannerSuccess={bannerSuccess} />
        <RevealOnScroll y={14}>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <select
              aria-label="Filter orders by status"
              value={orderStatusFilter}
              onChange={(e) => {
                setOrdersLoading(true);
                setOrderStatusFilter(e.target.value);
              }}
              className="h-10 border border-[#d5d1c8] bg-[#fbfaf7] px-3 text-[11px]"
            >
              <option value="">All order statuses</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {ordersLoading ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-16 animate-pulse bg-[#efede7]"
                />
              ))}
            </div>
          ) : orders.length ? (
            <div className="overflow-x-auto border-t border-[#dedbd3]">
              <table className="w-full min-w-[720px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#dedbd3] text-[9px] tracking-[.14em] text-[#858177] uppercase">
                    <th className="py-3 pr-4 font-semibold">Order</th>
                    <th className="py-3 pr-4 font-semibold">Customer</th>
                    <th className="py-3 pr-4 font-semibold">Items</th>
                    <th className="py-3 pr-4 font-semibold">Total</th>
                    <th className="py-3 text-right font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="border-b border-[#e4e1d8] text-[12px]"
                    >
                      <td className="py-3.5 pr-4">
                        <strong className="block font-medium">
                          #{order._id.slice(-8).toUpperCase()}
                        </strong>
                        <span className="text-[10px] text-[#77736b]">
                          {new Date(order.createdAt).toLocaleDateString(
                            "en-IN",
                          )}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
                        <strong className="block text-[#252521]">
                          {order.shippingAddress?.fullName || "Customer"}
                        </strong>
                        <span>
                          {order.shippingAddress?.city},{" "}
                          {order.shippingAddress?.state}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-[11px] text-[#5e5b53]">
                        {order.orderItems?.length || 0} line(s)
                      </td>
                      <td className="py-3.5 pr-4 font-medium">
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td className="py-3.5 text-right">
                        <select
                          aria-label={`Order status for ${order._id}`}
                          disabled={
                            busyId === order._id ||
                            !NEXT_STATUSES[order.orderStatus]
                          }
                          value={order.orderStatus}
                          onChange={(e) =>
                            handleOrderStatus(order._id, e.target.value)
                          }
                          className="h-8 border border-[#d5d1c8] bg-[#fbfaf7] px-2 text-[10px]"
                        >
                          {[order.orderStatus, ...(NEXT_STATUSES[order.orderStatus] || [])].map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="border border-[#dedbd3] px-6 py-12 text-center">
              <p className="font-[var(--serif)] text-2xl">
                No orders to display
              </p>
            </div>
          )}
        </RevealOnScroll>
      </section>
    </>
  );
}
