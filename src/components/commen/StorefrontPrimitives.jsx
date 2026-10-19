import { ArrowRight, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatPrice } from '../../data/products';
import { useShopStore } from '../../store/useShopStore';

export function ProductCard({ product, index = 0 }) {
  const saved = useShopStore((state) => state.wishlist.includes(product.id));
  const toggleWishlist = useShopStore((state) => state.toggleWishlist);
  const navigate = useNavigate();

  return (
    <article className="min-w-0 animate-[rise_.45s_both]" style={{ animationDelay: `${Math.min(index * 45, 240)}ms` }}>
      <div className="group relative aspect-[4/5] overflow-hidden bg-[#ebe8e1]">
        <Link className="block h-full w-full" to={`/product/${product.slug}`} aria-label={`View ${product.name}`}>
          <img className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" src={product.images[0]} alt={`${product.name}, ${product.category.toLowerCase()}`} loading="lazy" onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} />
        </Link>
        {product.newArrival && <span className="absolute top-3 left-3 bg-[#f7f5f0e8] px-[9px] py-1.5 text-[8px] tracking-[.12em] uppercase">New</span>}
        <button className={`absolute top-2.5 right-2.5 grid h-[34px] w-[34px] place-items-center rounded-full border-0 bg-[#389fa4] text-white hover:bg-[#2d898e] focus-visible:outline-2 focus-visible:outline-[#389fa4] ${saved ? 'bg-[#a0544c]' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`} aria-pressed={saved}>
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} />
        </button>
        <button className="absolute right-0 bottom-0 left-0 flex min-h-[43px] translate-y-full items-center justify-center gap-2 border-0 bg-[#389fa4] text-[10px] tracking-[.13em] text-white uppercase transition-transform group-hover:translate-y-0 group-focus-within:translate-y-0 max-[700px]:hidden" onClick={() => navigate(`/product/${product.slug}`)}>
          View piece <ArrowRight size={14} />
        </button>
      </div>
      <div className="mt-3.5 flex justify-between text-[9px] tracking-[.13em] text-[#858177] uppercase max-[700px]:mt-2.5 max-[700px]:text-[8px]">
        <span>{product.category}</span>
        {product.stock === 0 && <span className="text-[#a65348]">Sold out</span>}
      </div>
      <Link className="mt-1.5 block font-[var(--serif)] text-[16px] leading-[1.4] max-[700px]:text-[14px]" to={`/product/${product.slug}`}>
        {product.name}
      </Link>
      <div className="mt-1.5 flex items-center gap-[9px] text-[12px] max-[700px]:text-[11px]">
        <span>{formatPrice(product.price)}</span>
        {product.compareAt && <del className="text-[11px] text-[#928f86]">{formatPrice(product.compareAt)}</del>}
      </div>
    </article>
  );
}

export function ProductGrid({ items, layout = 'standard' }) {
  const columns = layout === 'shop'
    ? 'md:grid-cols-2 lg:grid-cols-3 lg:gap-x-[15px] lg:gap-y-7'
    : 'md:grid-cols-3 lg:grid-cols-4 lg:gap-x-4 lg:gap-y-[27px]';

  return items.length ? (
    <div className={`grid grid-cols-2 gap-x-[10px] gap-y-[23px] ${columns}`}>
      {items.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}
    </div>
  ) : (
    <EmptyState title="Nothing found just yet" text="Try adjusting your search or filters to explore the collection." action="Browse all pieces" to="/shop" />
  );
}

export function EmptyState({ title, text, action, to = '/shop' }) {
  return (
    <div className="flex min-h-[290px] flex-col items-center justify-center border border-[#dedbd3] px-5 py-[45px] text-center">
      <span className="font-[var(--serif)] text-[34px] italic text-[#a88f67]">V.</span>
      <h2 className="mt-[13px] mb-[7px] font-[var(--serif)] text-[27px] font-normal">{title}</h2>
      <p className="mb-[22px] max-w-[370px] text-[13px] leading-[1.7] text-[#77756f]">{text}</p>
      {action && <Link className="button button-dark mt-1" to={to}>{action}<ArrowRight size={15} /></Link>}
    </div>
  );
}

export function Breadcrumb({ items = [] }) {
  return (
    <div className="breadcrumb flex items-center gap-2.5 text-[10px] tracking-[.03em] text-[#827f77]">
      <Link className="hover:text-[#9a7842]" to="/">Home</Link>
      <span>/</span>
      {items.map((item, index) => (
        <span className={index === items.length - 1 ? 'text-[#413f39]' : ''} key={index}>
          {item.to ? <Link className="hover:text-[#9a7842]" to={item.to}>{item.label}</Link> : item.label}
        </span>
      ))}
    </div>
  );
}
