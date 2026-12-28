"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { formatPrice } from "../../utils/format";
import { useAuthStore } from "../../store/useAuthStore";
import { cancelOrder, getMyOrders } from "../../services/orderService";
import { Breadcrumb, EmptyState } from "../../components/common/StorefrontPrimitives";

export function OrdersPage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initialized = useAuthStore((s) => s.initialized);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");

  useEffect(() => {
    if (!initialized) return;
    if (!isAuthenticated) {
      return;
    }
    let active = true;
    getMyOrders()
      .then((data) => {
        if (active) {
          setOrders(data);
          setError("");
        }
      })
      .catch((err) => {
        if (active) setError(err?.message || "Could not load your orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [initialized, isAuthenticated]);

  const handleCancel = async (orderId) => {
    setCancellingId(orderId);
    setError("");
    try {
      const updated = await cancelOrder(orderId);
      setOrders((prev) =>
        prev.map((item) => (item._id === orderId ? updated : item)),
      );
    } catch (err) {
      setError(err?.message || "Could not cancel this order.");
    } finally {
      setCancellingId("");
    }
  };

  if (initialized && !isAuthenticated) {
    return (
      <>
        <div className="simple-head">
          <Breadcrumb items={[{ label: "Order history" }]} />
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>
            Order <em>history.</em>
          </h1>
          <p>Sign in to view your placed orders and delivery updates.</p>
        </div>
        <section className="section pt-0">
          <Link className="button button-dark" href="/login?redirect=/orders">
            Sign in to view orders <ArrowRight size={15} />
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      <div className="simple-head">
        <Breadcrumb items={[{ label: "Order history" }]} />
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>
          Order <em>history.</em>
        </h1>
        <p>Track your orders, totals, and delivery details.</p>
      </div>
      <section className="section order-list">
        {error && (
          <p className="feedback mb-4" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-16 animate-pulse border-t border-[var(--line)] bg-[#efede7]"
              />
            ))}
          </div>
        ) : orders.length ? (
          orders.map((order) => (
            <details className="order-card" key={order._id}>
              <summary>
                <span>
                  <small>ORDER</small>
                  <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                </span>
                <span>
                  <small>DATE</small>
                  <strong>
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </strong>
                </span>
                <span>
                  <small>STATUS</small>
                  <strong className="demo-status">{order.orderStatus}</strong>
                </span>
                <span>
                  <small>TOTAL</small>
                  <strong>{formatPrice(order.totalAmount)}</strong>
                </span>
                <ChevronDown />
              </summary>
              <div className="order-detail space-y-2">
                {order.orderItems.map((line, i) => (
                  <p key={line._id || i}>
                    {line.title} · Qty {line.quantity} ·{" "}
                    {formatPrice(line.price * line.quantity)}
                  </p>
                ))}
                {order.shippingAddress && (
                  <p className="text-[#8a867d]">
                    Deliver to: {order.shippingAddress.fullName},{" "}
                    {order.shippingAddress.street},{" "}
                    {order.shippingAddress.city},{" "}
                    {order.shippingAddress.state}{" "}
                    {order.shippingAddress.postalCode}
                  </p>
                )}
                {["PROCESSING", "CONFIRMED"].includes(order.orderStatus) && (
                  <button
                    type="button"
                    className="remove-link mt-2"
                    disabled={cancellingId === order._id}
                    onClick={() => handleCancel(order._id)}
                  >
                    {cancellingId === order._id
                      ? "Cancelling…"
                      : "Cancel order"}
                  </button>
                )}
              </div>
            </details>
          ))
        ) : (
          <EmptyState
            title="No orders to show"
            text="Orders you place at checkout will appear here."
            action="Explore the collection"
          />
        )}
      </section>
    </>
  );
}
