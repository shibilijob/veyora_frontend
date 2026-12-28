"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import Link from "next/link";
import CatalogImage from "../../components/CatalogImage";
import { formatPrice } from "../../utils/format";
import { useShopStore } from "../../store/useShopStore";
import { Breadcrumb, EmptyState } from "../../components/common/StorefrontPrimitives";
import { SyncNotice, SyncError } from "./SyncFeedback";

function CartLine({ line, onError }) {
  const update = useShopStore((s) => s.updateQuantity);
  const remove = useShopStore((s) => s.removeFromCart);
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
      <Link prefetch={false} href={`/product/${product.slug}`} className="cart-line-image">
        {product.images?.[0] ? (
          <CatalogImage width={116} height={145}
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
        <Link href={`/product/${product.slug}`} className="cart-product-name">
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
  const syncError = useShopStore((s) => s.syncError);
  const lines = useShopStore((s) => s.cart);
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
      <div className="simple-head">
        <Breadcrumb items={[{ label: "Your bag" }]} />
        <p className="eyebrow">YOUR VEYORA EDIT</p>
        <h1>
          Your <em>bag.</em>
        </h1>
      </div>
      <SyncNotice />
      {syncError ? <SyncError message={syncError} /> : lines.length ? (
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
            <Link className="button button-dark checkout-cta" href="/checkout">
              Continue to checkout <ArrowRight size={16} />
            </Link>
            <Link className="under-link" href="/shop">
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
