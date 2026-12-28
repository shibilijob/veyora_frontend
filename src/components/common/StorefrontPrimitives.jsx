import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard, CollectionRetry } from "./ProductCard";

export { ProductCard };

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
        <CollectionRetry onRetry={onRetry} />
      </div>
    );
  }

  return items.length ? (
    <div className={`grid grid-cols-2 gap-x-[10px] gap-y-[23px] ${columns}`}>
      {items.map((product, index) => (
        <ProductCard listing={layout === "shop"} key={product.id} product={product} index={index} />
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
        <Link className="button button-dark mt-1" href={to}>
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
      <Link className="hover:text-[#9a7842]" href="/">
        Home
      </Link>
      {items.map((item, index) => (
        <span
          className={`flex items-center gap-2.5 ${index === items.length - 1 ? "text-[#413f39]" : ""}`}
          key={index}
        >
          <span aria-hidden="true">/</span>
          {item.to ? (
            <Link className="hover:text-[#9a7842]" prefetch={false} href={item.to}>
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
