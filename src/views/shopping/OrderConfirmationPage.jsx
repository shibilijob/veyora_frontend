"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { formatPrice } from "../../utils/format";
import { getOrderById } from "../../services/orderService";
import { RevealOnScroll } from "../../components/common/MotionPrimitives";

export function OrderConfirmationPage({ orderId }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(Boolean(orderId));
  const [error, setError] = useState("");

  useEffect(() => {
    if (order || !orderId) return;
    let active = true;
    getOrderById(orderId)
      .then((fetched) => {
        if (active) setOrder(fetched);
      })
      .catch((err) => {
        if (active) setError(err?.message || "Order could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [order, orderId]);

  if (loading) {
    return (
      <section className="confirmation section">
        <p className="eyebrow">CONFIRMING YOUR ORDER</p>
        <h1>
          Preparing your <em>summary…</em>
        </h1>
      </section>
    );
  }

  return (
    <>
      <RevealOnScroll y={20}>
        <section className="confirmation section">
          <span className="confirmation-check">
            <Check size={25} />
          </span>
          <p className="eyebrow">ORDER CONFIRMATION</p>
          <h1>
            {order ? (
              <>
                Your order
                <br />
                <em>is confirmed.</em>
              </>
            ) : (
              <>
                No recent
                <br />
                <em>order found.</em>
              </>
            )}
          </h1>
          <p>
            {order
              ? "Thank you for your order with Veyora.lux. We are preparing your pieces with care."
              : error ||
                "Your order confirmation will appear here once you complete checkout."}
          </p>
          {order && (
            <div className="confirmation-card">
              <span>ORDER REFERENCE</span>
              <strong>#{order._id.slice(-8).toUpperCase()}</strong>
              <span>STATUS</span>
              <strong>{order.orderStatus}</strong>
              <span>PAYMENT</span>
              <strong>{order.paymentInfo?.method || "COD"}</strong>
              <span>TOTAL</span>
              <strong>{formatPrice(order.totalAmount)}</strong>
            </div>
          )}
          <div className="button-row">
            <Link
              className="button button-dark"
              href={order ? "/orders" : "/shop"}
            >
              {order ? "View your orders" : "Explore the collection"}{" "}
              <ArrowRight size={15} />
            </Link>
            <Link className="under-link" href="/shop">
              Return to the collection
            </Link>
          </div>
        </section>
      </RevealOnScroll>
    </>
  );
}
