import { ArrowRight, Heart } from "lucide-react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { formatPrice } from "../../utils/format";
import { useShopStore } from "../../store/useShopStore";

const LUXURY_EASE = [0.16, 1, 0.3, 1];

export function ProductCard({ product, index = 0 }) {
  const saved = useShopStore((state) => state.wishlist.includes(product.id));
  const toggleWishlist = useShopStore((state) => state.toggleWishlist);
  const navigate = useNavigate();
  const primaryImage = product.images?.[0] || "";
  const categoryLabel = product.category || "Veyora";

  return (
    <motion.article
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
          to={`/product/${product.slug}`}
          aria-label={`View ${product.name}`}
        >
          {primaryImage ? (
            <img
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
              src={primaryImage}
              alt={`${product.name}, ${categoryLabel.toLowerCase()}`}
              loading="lazy"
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
          onClick={() => toggleWishlist(product)}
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
          onClick={() => navigate(`/product/${product.slug}`)}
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
        to={`/product/${product.slug}`}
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
    </motion.article>
  );
}

export function ProductGridSkeleton({ count = 4, layout = "standard" }) {
  const columns =
    layout === "shop"
      ? "md:grid-cols-2 lg:grid-cols-3 lg:gap-x-[15px] lg:gap-y-7"
      : "md:grid-cols-3 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-[27px]";

  return (
    <div
      className={`grid grid-cols-2 gap-x-[10px] gap-y-[23px] ${columns}`}
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/5] bg-[#e5e2d9]" />
          <div className="mt-3.5 h-2.5 w-1/3 bg-[#e5e2d9]" />
          <div className="mt-2 h-4 w-3/4 bg-[#e5e2d9]" />
          <div className="mt-2 h-3 w-1/4 bg-[#e5e2d9]" />
        </div>
      ))}
    </div>
  );
}

export function ProductGrid({
  items,
  layout = "standard",
  loading = false,
  error = null,
  onRetry,
}) {
  const columns =
    layout === "shop"
      ? "md:grid-cols-2 lg:grid-cols-3 lg:gap-x-[15px] lg:gap-y-7"
      : "md:grid-cols-3 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-[27px]";

  if (loading) {
    return (
      <ProductGridSkeleton
        count={layout === "shop" ? 6 : 4}
        layout={layout}
      />
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center border border-[#dedbd3] px-5 py-10 text-center">
        <span className="font-[var(--serif)] text-[34px] italic text-[#a88f67]">
          V.
        </span>
        <h2 className="mt-3 mb-2 font-[var(--serif)] text-[24px] font-normal">
          Unable to load the collection
        </h2>
        <p className="mb-5 max-w-[380px] text-[12px] leading-[1.7] text-[#77756f]">
          {error}
        </p>
        {onRetry && (
          <button className="button button-dark" onClick={onRetry}>
            Try again <ArrowRight size={15} />
          </button>
        )}
      </div>
    );
  }

  return items.length ? (
    <div className={`grid grid-cols-2 gap-x-[10px] gap-y-[23px] ${columns}`}>
      {items.map((product, index) => (
        <ProductCard key={product.id} product={product} index={index} />
      ))}
    </div>
  ) : (
    <EmptyState
      title="Nothing found just yet"
      text="Try adjusting your search or filters to explore the collection."
      action="Browse all pieces"
      to="/shop"
    />
  );
}

export function EmptyState({ title, text, action, to = "/shop" }) {
  return (
    <div className="flex min-h-[290px] flex-col items-center justify-center border border-[#dedbd3] px-5 py-[45px] text-center">
      <span className="font-[var(--serif)] text-[34px] italic text-[#a88f67]">
        V.
      </span>
      <h2 className="mt-[13px] mb-[7px] font-[var(--serif)] text-[27px] font-normal">
        {title}
      </h2>
      <p className="mb-[22px] max-w-[370px] text-[13px] leading-[1.7] text-[#77756f]">
        {text}
      </p>
      {action && (
        <Link className="button button-dark mt-1" to={to}>
          {action}
          <ArrowRight size={15} />
        </Link>
      )}
    </div>
  );
}

export function Breadcrumb({ items = [] }) {
  return (
    <nav
      className="breadcrumb flex items-center gap-2.5 text-[10px] tracking-[.03em] text-[#827f77]"
      aria-label="Breadcrumb"
    >
      <Link className="hover:text-[#9a7842]" to="/">
        Home
      </Link>
      {items.map((item, index) => (
        <span
          className={`flex items-center gap-2.5 ${index === items.length - 1 ? "text-[#413f39]" : ""}`}
          key={index}
        >
          <span aria-hidden="true">/</span>
          {item.to ? (
            <Link className="hover:text-[#9a7842]" to={item.to}>
              {item.label}
            </Link>
          ) : (
            item.label
          )}
        </span>
      ))}
    </nav>
  );
}
