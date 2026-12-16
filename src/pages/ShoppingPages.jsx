import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Minus,
  Plus,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { useAuthStore } from "../store/useAuthStore";
import { useShopStore } from "../store/useShopStore";
import {
  cancelOrder,
  createOrder,
  getMyOrders,
  getOrderById,
} from "../services/orderService";
import { getAvailablePaymentMethods } from "../services/paymentService";
import {
  Breadcrumb,
  EmptyState,
  ProductCard,
} from "../components/commen/StorefrontPrimitives";
import { RevealOnScroll } from "../components/commen/MotionPrimitives";
import { SeoHead } from "../components/commen/SeoHead";

const useStore = (selector) => useShopStore(selector);

function WishlistSavedItem({ product, index }) {
  const [variant, setVariant] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const toggle = useStore((s) => s.toggleWishlist);
  const moveWishlistToBag = useStore((s) => s.moveWishlistToBag);
  const navigate = useNavigate();

  const moveToCart = async () => {
    if (product.variants?.length && !variant) {
      setFeedback("Choose an option before adding this piece.");
      return;
    }
    setBusy(true);
    setFeedback("");
    try {
      await moveWishlistToBag(product, variant);
      navigate("/cart");
    } catch (err) {
      setFeedback(err?.message || "Could not move item to bag.");
      setBusy(false);
    }
  };

  return (
    <div className="wishlist-item">
      <ProductCard product={product} index={index} />
      {product.stock > 0 && product.variants?.length > 0 && (
        <label className="mt-[11px] flex flex-col gap-1.5 text-[9px] text-[#77736b]">
          Select option
          <select
            className="h-9 border border-[#d5d1c8] bg-transparent px-2 text-[10px] text-[#393832]"
            aria-label={`Select an option for ${product.name}`}
            value={variant}
            onChange={(e) => {
              setVariant(e.target.value);
              setFeedback("");
            }}
          >
            <option value="">Choose an option</option>
            {product.variants.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="mt-[11px] flex items-center gap-[13px] max-[700px]:flex-col max-[700px]:items-stretch max-[700px]:gap-[7px]">
        <button
          className="button button-dark min-h-10 flex-1 text-[9px]"
          disabled={!product.stock || busy}
          onClick={moveToCart}
        >
          {!product.stock
            ? "Unavailable"
            : busy
              ? "Moving…"
              : "Move to bag"}
        </button>
        <button
          className="text-button max-[700px]:self-start"
          onClick={() => toggle(product)}
        >
          Remove
        </button>
      </div>
      <p className="feedback" role="status">
        {feedback}
      </p>
    </div>
  );
}

export function WishlistPage() {
  const saved = useStore((s) => s.wishlistItems);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <>
      <SeoHead title="Wishlist" noindex />
      <div className="simple-head">
        <Breadcrumb items={[{ label: "Wishlist" }]} />
        <p className="eyebrow">YOUR PRIVATE EDIT</p>
        <h1>
          Saved <em>for later.</em>
        </h1>
        <p>
          {isAuthenticated
            ? "Your curated edit, synced with your Veyora account."
            : "A personal collection kept close while you explore."}
        </p>
      </div>
      <section className="section shop-section">
        {saved.length ? (
          <div className="wishlist-grid">
            {saved.map((product, index) => (
              <WishlistSavedItem
                product={product}
                index={index}
                key={product.id}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Your edit is waiting"
            text="Save pieces you love and they will be gathered here."
            action="Explore the collection"
          />
        )}
      </section>
    </>
  );
}

function CartLine({ line, onError }) {
  const update = useStore((s) => s.updateQuantity);
  const remove = useStore((s) => s.removeFromCart);
  const product = line.product;
  if (!product) return null;

  const handleUpdate = async (qty) => {
    try {
      await update(line.key, qty);
    } catch (err) {
      onError?.(err?.message || "Could not update quantity.");
    }
  };

  const handleRemove = async () => {
    try {
      await remove(line.key);
    } catch (err) {
      onError?.(err?.message || "Could not remove item.");
    }
  };

  return (
    <article className="cart-line">
      <Link to={`/product/${product.slug}`} className="cart-line-image">
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="grid h-full w-full place-items-center font-[var(--serif)] text-xl italic text-[#a88f67]">
            V.
          </div>
        )}
      </Link>
      <div className="cart-line-info">
        <p className="eyebrow">{product.category || "Veyora"}</p>
        <Link to={`/product/${product.slug}`} className="cart-product-name">
          {product.name}
        </Link>
        <span>{line.variant || product.color || "Veyora standard"}</span>
        <div className="quantity-control">
          <button
            onClick={() => handleUpdate(line.quantity - 1)}
            aria-label={`Decrease ${product.name} quantity`}
          >
            <Minus size={14} />
          </button>
          <span>{line.quantity}</span>
          <button
            onClick={() => handleUpdate(line.quantity + 1)}
            aria-label={`Increase ${product.name} quantity`}
          >
            <Plus size={14} />
          </button>
        </div>
        <button className="remove-link" onClick={handleRemove}>
          Remove
        </button>
      </div>
      <strong>{formatPrice(product.price * line.quantity)}</strong>
    </article>
  );
}

export function CartPage() {
  const lines = useStore((s) => s.cart);
  const subtotal = lines.reduce(
    (sum, l) => sum + (l.product?.price || 0) * l.quantity,
    0,
  );
  const shippingCharge = subtotal > 0 && subtotal < 2999 ? 99 : 0;
  const tax = Math.round(subtotal * 0.05);
  const estimatedTotal = subtotal + tax + shippingCharge;
  const [error, setError] = useState("");

  return (
    <>
      <SeoHead title="Your Bag" noindex />
      <div className="simple-head">
        <Breadcrumb items={[{ label: "Your bag" }]} />
        <p className="eyebrow">YOUR VEYORA EDIT</p>
        <h1>
          Your <em>bag.</em>
        </h1>
      </div>
      {lines.length ? (
        <section className="section cart-layout">
          <div>
            <div className="cart-column-head">
              <span>Piece</span>
              <span>Subtotal</span>
            </div>
            {error && (
              <p className="feedback mt-3" role="alert">
                {error}
              </p>
            )}
            {lines.map((line) => (
              <CartLine line={line} key={line.key} onError={setError} />
            ))}
          </div>
          <aside className="cart-summary">
            <p className="eyebrow">ORDER SUMMARY</p>
            <div>
              <span>Subtotal</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <div>
              <span>Estimated GST (5%)</span>
              <strong>{formatPrice(tax)}</strong>
            </div>
            <div>
              <span>Delivery</span>
              <span>
                {shippingCharge === 0
                  ? "Complimentary"
                  : formatPrice(shippingCharge)}
              </span>
            </div>
            <p className="summary-note">
              Complimentary delivery on orders of ₹2,999 and above.
            </p>
            <div className="summary-total">
              <span>Estimated total</span>
              <strong>{formatPrice(estimatedTotal)}</strong>
            </div>
            <Link className="button button-dark checkout-cta" to="/checkout">
              Continue to checkout <ArrowRight size={16} />
            </Link>
            <Link className="under-link" to="/shop">
              <ArrowLeft size={15} /> Continue exploring
            </Link>
          </aside>
        </section>
      ) : (
        <section className="section">
          <EmptyState
            title="Your bag is taking a moment"
            text="The pieces you add will be gathered here."
            action="Explore the collection"
          />
        </section>
      )}
    </>
  );
}

export function CheckoutPage() {
  const lines = useStore((s) => s.cart);
  const clearCartLocal = () => useShopStore.setState({ cart: [] });
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initialized = useAuthStore((s) => s.initialized);
  const navigate = useNavigate();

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

  if (!lines.length) {
    return (
      <>
        <SeoHead title="Checkout" noindex />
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
        <SeoHead title="Sign In to Checkout" noindex />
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
              to="/login?redirect=/checkout"
            >
              Sign in <ArrowRight size={15} />
            </Link>
            <Link
              className="button button-outline"
              to="/register?redirect=/checkout"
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
      const order = await createOrder({
        shippingAddress: resolvedForm,
        paymentMethod,
      });
      clearCartLocal();
      navigate(`/order-confirmation?id=${encodeURIComponent(order._id)}`, {
        state: { order },
      });
    } catch (err) {
      setError(err?.message || "Unable to place your order. Please try again.");
      setBusy(false);
    }
  };

  return (
    <>
      <SeoHead title="Checkout" noindex />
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
            {busy ? "Placing order…" : "Place order"} <ArrowRight size={16} />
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
                <img
                  src={p.images?.[0] || ""}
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

export function OrderConfirmationPage() {
  const { state, search } = useLocation();
  const orderId = new URLSearchParams(search).get("id");
  const [order, setOrder] = useState(state?.order || null);
  const [loading, setLoading] = useState(!state?.order && Boolean(orderId));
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
      <SeoHead title="Order Confirmation" noindex />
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
              to={order ? "/orders" : "/shop"}
            >
              {order ? "View your orders" : "Explore the collection"}{" "}
              <ArrowRight size={15} />
            </Link>
            <Link className="under-link" to="/shop">
              Return to the collection
            </Link>
          </div>
        </section>
      </RevealOnScroll>
    </>
  );
}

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
        <SeoHead title="Order History" noindex />
        <div className="simple-head">
          <Breadcrumb items={[{ label: "Order history" }]} />
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>
            Order <em>history.</em>
          </h1>
          <p>Sign in to view your placed orders and delivery updates.</p>
        </div>
        <section className="section pt-0">
          <Link className="button button-dark" to="/login?redirect=/orders">
            Sign in to view orders <ArrowRight size={15} />
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      <SeoHead title="Order History" noindex />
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

export default CartPage;
