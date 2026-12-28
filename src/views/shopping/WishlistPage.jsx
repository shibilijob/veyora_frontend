"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../store/useAuthStore";
import { useShopStore } from "../../store/useShopStore";
import { Breadcrumb, EmptyState, ProductCard } from "../../components/common/StorefrontPrimitives";
import { SyncNotice, SyncError } from "./SyncFeedback";

function WishlistSavedItem({ product, index }) {
  const [variant, setVariant] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const toggle = useShopStore((s) => s.toggleWishlist);
  const moveWishlistToBag = useShopStore((s) => s.moveWishlistToBag);
  const router = useRouter();

  const moveToCart = async () => {
    if (product.variants?.length && !variant) {
      setFeedback("Choose an option before adding this piece.");
      return;
    }
    setBusy(true);
    setFeedback("");
    try {
      await moveWishlistToBag(product, variant);
      router.push("/cart");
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
          onClick={() => toggle(product).catch((err) => setFeedback(err.message))}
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
  const saved = useShopStore((s) => s.wishlistItems);
  const syncError = useShopStore((s) => s.syncError);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  return (
    <>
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
        <SyncNotice />
        {syncError ? <SyncError message={syncError} /> : saved.length ? (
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
