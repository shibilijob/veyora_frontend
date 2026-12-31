"use client";

import { memo, useState } from "react";
import { ArrowRight, Heart } from "lucide-react";
import { m as motion } from "framer-motion";
import CatalogImage from "../CatalogImage";
import { revealFallback } from "./revealFallback";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "../../utils/format";
import { useShopStore } from "../../store/useShopStore";

const LUXURY_EASE = [0.16, 1, 0.3, 1];

export const ProductCard = memo(function ProductCard({ product, index = 0, listing = false }) {
  const saved = useShopStore((state) => state.wishlist.includes(product.id));
  const toggleWishlist = useShopStore((state) => state.toggleWishlist);
  const router = useRouter();
  const [error, setError] = useState("");
  const primaryImage = product.images?.[0] || "";
  const categoryLabel = product.category || "Veyora";

  return (
    <motion.article
      {...revealFallback}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.6,
        delay: Math.min(index * 0.05, 0.25),
        ease: LUXURY_EASE,
      }}
      className="min-w-0"
    >
      <div className="group relative aspect-[4/5] overflow-hidden bg-[#ebe8e1]">
        <Link
          className="block h-full w-full"
          prefetch={false}
          href={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
        >
          {primaryImage ? (
            <CatalogImage width={480} height={600} sizes={listing
                ? "(max-width: 700px) 45vw, (max-width: 1023px) calc(44vw - 108px), (max-width: 1440px) calc(28vw - 78px), 325px"
                : "(max-width: 767px) 45vw, (max-width: 1023px) 30vw, 300px"}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
              src={primaryImage}
              alt={`${product.name}, ${categoryLabel.toLowerCase()}`}
              loading={listing && index < 2 ? "eager" : "lazy"}
              decoding="async"
            />
          ) : (
            <div className="grid h-full w-full place-items-center font-[var(--serif)] text-2xl italic text-[#a88f67]">
              V.
            </div>
          )}
        </Link>
        {product.newArrival && (
          <span className="absolute top-3 left-3 bg-[#f7f5f0e8] px-[9px] py-1.5 text-[8px] tracking-[.12em] uppercase">
            New
          </span>
        )}
        <button
          className={`absolute top-2.5 right-2.5 grid h-[34px] w-[34px] place-items-center rounded-full border-0 text-white focus-visible:outline-2 focus-visible:outline-[#389fa4] ${
            saved
              ? "bg-[#a0544c] hover:bg-[#8a453e]"
              : "bg-[#389fa4] hover:bg-[#2d898e]"
          }`}
          onClick={() => {
            setError("");
            toggleWishlist(product).catch((err) => setError(err.message));
          }}
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={saved}
        >
          <Heart size={18} fill={saved ? "currentColor" : "none"} />
        </button>
        <button
          className="absolute right-0 bottom-0 left-0 flex min-h-[43px] translate-y-full items-center justify-center gap-2 border-0 bg-[#389fa4] text-[10px] tracking-[.13em] text-white uppercase transition-transform group-hover:translate-y-0 group-focus-within:translate-y-0 max-[700px]:hidden"
          onClick={() => router.push(`/product/${product.slug}`)}
        >
          View piece <ArrowRight size={14} />
        </button>
      </div>
      <div className="mt-3.5 flex justify-between text-[9px] tracking-[.13em] text-[#858177] uppercase max-[700px]:mt-2.5 max-[700px]:text-[8px]">
        <span>{categoryLabel}</span>
        {product.stock === 0 && <span className="text-[#a65348]">Sold out</span>}
      </div>
      <Link
        className="mt-1.5 block font-[var(--serif)] text-[16px] leading-[1.4] max-[700px]:text-[14px]"
        prefetch={false}
        href={`/product/${product.slug}`}
      >
        {product.name}
      </Link>
      <div className="mt-1.5 flex items-center gap-[9px] text-[12px] max-[700px]:text-[11px]">
        <span>{formatPrice(product.price)}</span>
        {product.compareAt && (
          <del className="text-[11px] text-[#928f86]">
            {formatPrice(product.compareAt)}
          </del>
        )}
      </div>
      {error && <p className="feedback" role="alert">{error}</p>}
    </motion.article>
  );
});

export function CollectionRetry({ onRetry }) {
  const router = useRouter();
  return (
    <button className="button button-dark" onClick={onRetry || (() => router.refresh())}>
      Try again <ArrowRight size={15} />
    </button>
  );
}
