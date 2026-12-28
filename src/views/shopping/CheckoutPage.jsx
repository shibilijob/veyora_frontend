"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageLoader from "../../components/PageLoader";
import CatalogImage from "../../components/CatalogImage";
import { formatPrice } from "../../utils/format";
import { useAuthStore } from "../../store/useAuthStore";
import { useShopStore } from "../../store/useShopStore";
import { createOrder } from "../../services/orderService";
import { checkoutRequest, needsReview } from "../../services/checkout";
import { getAvailablePaymentMethods } from "../../services/paymentService";
import { Breadcrumb, EmptyState } from "../../components/common/StorefrontPrimitives";
import { SyncNotice, SyncError } from "./SyncFeedback";

export function CheckoutPage() {
  const lines = useShopStore((s) => s.cart);
  const refresh = useShopStore((s) => s.syncFromBackend);
  const [review, setReview] = useState(false);
  const clearCartLocal = useShopStore((s) => s.clearAfterOrder);
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initialized = useAuthStore((s) => s.initialized);
  const router = useRouter();

  const subtotal = lines.reduce(
    (sum, l) => sum + (l.product?.price || 0) * l.quantity,
    0,
  );
  const tax = Math.round(subtotal * 0.05);
  const shippingCharge = subtotal >= 2999 ? 0 : 99;
  const totalAmount = subtotal + tax + shippingCharge;

  const paymentMethods = getAvailablePaymentMethods();
  const [paymentMethod, setPaymentMethod] = useState(
    paymentMethods[0]?.id || "COD",
  );
  const [form, setForm] = useState({
    fullName: null,
    phone: null,
    street: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const resolvedForm = {
    ...form,
    fullName: form.fullName ?? user?.name ?? "",
    phone: form.phone ?? user?.phone ?? "",
  };

  const syncing = useShopStore((s) => s.syncing);
  const syncError = useShopStore((s) => s.syncError);
  if (!initialized || syncing) return <PageLoader />;
  if (syncError) return <SyncError message={syncError} />;

  if (!lines.length) {
    return (
      <>
        <div className="simple-head">
          <Breadcrumb items={[{ label: "Checkout" }]} />
          <p className="eyebrow">CHECKOUT</p>
          <h1>
            Nothing in <em>your bag.</em>
          </h1>
        </div>
        <section className="section">
          <EmptyState
            title="Start with a piece you love"
            text="Your bag is empty. Explore the collection to begin."
            action="Explore the collection"
          />
        </section>
      </>
    );
  }

  if (initialized && !isAuthenticated) {
    return (
      <>
        <div className="simple-head">
          <Breadcrumb
            items={[
              { label: "Your bag", to: "/cart" },
              { label: "Checkout" },
            ]}
          />
          <p className="eyebrow">ACCOUNT REQUIRED</p>
          <h1>
            Sign in to <em>continue.</em>
          </h1>
          <p>
            Please sign in or create an account to confirm your delivery details
            and place your order. Your bag will be preserved automatically.
          </p>
        </div>
        <section className="section pt-0">
          <div className="flex flex-wrap gap-4">
            <Link
              className="button button-dark"
              href="/login?redirect=/checkout"
            >
              Sign in <ArrowRight size={15} />
            </Link>
            <Link
              className="button button-outline"
              href="/register?redirect=/checkout"
            >
              Create an account <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </>
    );
  }

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    setBusy(true);
    setError("");
    try {
      const order = await createOrder(checkoutRequest(lines, resolvedForm, paymentMethod, totalAmount));
      clearCartLocal();
      router.push(`/order-confirmation?id=${encodeURIComponent(order._id)}`);
    } catch (err) {
      if (needsReview(err)) {
        setReview(true);
        await refresh();
      }
      setError(err?.message || "Unable to place your order. Please try again.");
      setBusy(false);
    }
  };

  return (
    <>
      <div className="simple-head checkout-head">
        <Breadcrumb
          items={[{ label: "Your bag", to: "/cart" }, { label: "Checkout" }]}
        />
        <p className="eyebrow">SECURE CHECKOUT</p>
        <h1>
          Complete your <em>details.</em>
        </h1>
      </div>
      <section className="section checkout-layout">
        <form className="checkout-form" onSubmit={submit}>
          <SyncNotice />
          <fieldset>
            <legend>Contact</legend>
            <label>
              Full name
              <input
                required
                minLength="2"
                name="fullName"
                autoComplete="name"
                value={resolvedForm.fullName}
                onChange={update}
              />
            </label>
            <label>
              Phone number
              <input
                required
                minLength="8"
                type="tel"
                name="phone"
                autoComplete="tel"
                placeholder="+91 98765 43210"
                value={resolvedForm.phone}
                onChange={update}
              />
            </label>
          </fieldset>
          <fieldset>
            <legend>Delivery address</legend>
            <label>
              Street address
              <input
                required
                name="street"
                autoComplete="street-address"
                value={resolvedForm.street}
                onChange={update}
              />
            </label>
            <div className="form-row">
              <label>
                City
                <input
                  required
                  name="city"
                  autoComplete="address-level2"
                  value={resolvedForm.city}
                  onChange={update}
                />
              </label>
              <label>
                State / region
                <input
                  required
                  name="state"
                  autoComplete="address-level1"
                  value={resolvedForm.state}
                  onChange={update}
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Postal code
                <input
                  required
                  name="postalCode"
                  autoComplete="postal-code"
                  value={resolvedForm.postalCode}
                  onChange={update}
                />
              </label>
              <label>
                Country
                <input
                  required
                  name="country"
                  autoComplete="country-name"
                  value={resolvedForm.country}
                  onChange={update}
                />
              </label>
            </div>
          </fieldset>
          <fieldset>
            <legend>Payment</legend>
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <label
                  key={method.id}
                  className="flex cursor-pointer flex-row items-start gap-3 border border-[#d5d1c8] bg-[#fbfaf7] p-4"
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="mt-0.5 h-4 w-4 accent-[#173a37]"
                  />
                  <div>
                    <strong className="block text-[12px] font-medium text-[#252521]">
                      {method.label}
                    </strong>
                    <span className="text-[10px] text-[#77736b]">
                      {method.description}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="feedback" role="alert">
            {error}
          </p>
          <button
            className="button button-dark checkout-cta"
            disabled={busy}
          >
            {busy ? "Placing order…" : review ? "Confirm order for " + formatPrice(totalAmount) : "Place order"} <ArrowRight size={16} />
          </button>
        </form>
        <aside className="checkout-summary">
          <p className="eyebrow">
            IN YOUR BAG · {lines.reduce((n, l) => n + l.quantity, 0)} ITEMS
          </p>
          {lines.map((l) => {
            const p = l.product;
            return p ? (
              <div className="checkout-line" key={l.key}>
                <CatalogImage width={53} height={61}
                  src={p.images?.[0]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <strong>{p.name}</strong>
                  <span>
                    {l.variant || p.color || "Veyora standard"} · Qty{" "}
                    {l.quantity}
                  </span>
                </div>
                <b>{formatPrice(p.price * l.quantity)}</b>
              </div>
            ) : null;
          })}
          <div className="summary-total">
            <span>Subtotal</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>
          <div className="summary-total">
            <span>GST (5%)</span>
            <strong>{formatPrice(tax)}</strong>
          </div>
          <div className="summary-total">
            <span>Delivery</span>
            <span>
              {shippingCharge === 0
                ? "Complimentary"
                : formatPrice(shippingCharge)}
            </span>
          </div>
          <div className="summary-total grand-total">
            <span>Total</span>
            <strong>{formatPrice(totalAmount)}</strong>
          </div>
        </aside>
      </section>
    </>
  );
}
