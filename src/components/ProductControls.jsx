"use client";

import { useState } from "react";
import { ArrowRight, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useShopStore } from "../store/useShopStore";
import CatalogImage from "./CatalogImage";

const cls = (...values) => values.filter(Boolean).join(" ");

export function Gallery({ product }) {
  const [image, setImage] = useState(0);
  return (
    <>
      <div className="gallery-main">
        {product.images?.[image] ? (
          <CatalogImage width={700} height={800} sizes="(max-width: 700px) 90vw, (max-width: 1000px) 46vw, (max-width: 1440px) 43vw, 612px" loading="eager" fetchPriority="high"
            src={product.images[image]}
            alt={product.name}
            decoding="async"
          />
        ) : (
          <div className="grid h-full w-full place-items-center font-[var(--serif)] text-4xl italic text-[#a88f67]">
            V.
          </div>
        )}
      </div>
      {product.images?.length > 1 && (
        <div className="gallery-thumbs">
          {product.images.map((src, i) => (
            <button
              key={src + i}
              className={i === image ? "thumb-active" : ""}
              onClick={() => setImage(i)}
              aria-label={`View image ${i + 1} of ${product.name}`}
            >
              <CatalogImage width={66} height={78} sizes="(max-width: 700px) 55px, 66px" src={src} alt="" loading="lazy" decoding="async" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function PurchaseControls({ product }) {
  const [variant, setVariant] = useState("");
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const add = useShopStore((s) => s.addToCart);
  const saved = useShopStore((s) =>
    s.wishlist.includes(product.id),
  );
  const toggle = useShopStore((s) => s.toggleWishlist);
  const router = useRouter();

  const addItem = async () => {
    if (product.variants?.length && !variant) {
      setError("Please select an option to continue.");
      setMessage("");
      return;
    }
    if (!product.stock) {
      setError("This piece is currently unavailable.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await add(product, variant, qty);
      setMessage(`${product.name} has been added to your bag.`);
    } catch (err) {
      setError(err?.message || "Could not add this piece to your bag.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleWishlist = async () => {
    try {
      await toggle(product);
    } catch (err) {
      setError(err?.message || "Could not update your wishlist.");
    }
  };

  return (
    <>
      {product.variants?.length > 0 && (
        <fieldset className="variant-field">
          <legend>
            {product.category === "Footwear" ||
            product.category === "Perfumes"
              ? "Select size"
              : "Select option"}
            {variant && <span> — {variant}</span>}
          </legend>
          <div className="variant-options">
            {product.variants.map((v) => (
              <button
                type="button"
                key={v}
                className={variant === v ? "variant-selected" : ""}
                onClick={() => {
                  setVariant(v);
                  setError("");
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <div className="stock-line">
        <span className={product.stock ? "stock-dot" : "stock-dot out"} />
        {product.stock
          ? `${product.stock} available in stock`
          : "Currently unavailable"}
      </div>
      <div className="purchase-row">
        <div className="quantity-control">
          <button
            onClick={() => setQty(Math.max(1, qty - 1))}
            aria-label="Decrease quantity"
          >
            <Minus size={15} />
          </button>
          <span>{qty}</span>
          <button
            onClick={() =>
              setQty(Math.min(product.stock || 1, qty + 1))
            }
            aria-label="Increase quantity"
          >
            <Plus size={15} />
          </button>
        </div>
        <button
          className="button button-dark add-bag"
          onClick={addItem}
          disabled={!product.stock || busy}
        >
          {busy ? "Adding…" : "Add to bag"} <ShoppingBag size={17} />
        </button>
        <button
          className={cls("icon-button detail-heart", saved && "is-saved")}
          aria-label={
            saved ? "Remove from wishlist" : "Add to wishlist"
          }
          aria-pressed={saved}
          onClick={handleToggleWishlist}
        >
          <Heart size={19} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <p className="feedback" role="status">
        {error || message}
      </p>
      {message && (
        <button
          className="under-link"
          onClick={() => router.push("/cart")}
        >
          View your bag <ArrowRight size={15} />
        </button>
      )}
    </>
  );
}
