import { useCallback, useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { getProducts } from "../services/catalogService";
import { useCatalogStore } from "../store/useCatalogStore";
import {
  Breadcrumb,
  ProductGrid,
} from "../components/commen/StorefrontPrimitives";
import { RevealOnScroll } from "../components/commen/MotionPrimitives";
import { SeoHead } from "../components/commen/SeoHead";
import { NotFound } from "./BrandPages";

const cls = (...values) => values.filter(Boolean).join(" ");

const SORT_MAP = {
  featured: "-isFeatured,-createdAt",
  newest: "-createdAt",
  popular: "-ratingsAverage,-ratingsQuantity",
  "price-low": "price",
  "price-high": "-price",
};

export function ShopPage({ categorySlug }) {
  const categories = useCatalogStore((s) => s.categories);
  const categoriesLoaded = useCatalogStore((s) => s.categoriesLoaded);
  const category = categories.find((c) => c.slug === categorySlug);

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sort, setSort] = useState(
    () => new URLSearchParams(window.location.search).get("sort") || "featured",
  );
  const [ceiling, setCeiling] = useState(25000);
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProducts({
        category: categorySlug || undefined,
        search: debouncedQuery || undefined,
        maxPrice: ceiling < 25000 ? ceiling : undefined,
        sort: SORT_MAP[sort] || "-createdAt",
        page,
        limit: 12,
      });
      setProducts(res.products);
      setTotal(res.total);
      setPages(res.pages || 1);
    } catch (err) {
      setError(err?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [categorySlug, debouncedQuery, ceiling, sort, page]);

  useEffect(() => {
    let active = true;
    getProducts({
      category: categorySlug || undefined,
      search: debouncedQuery || undefined,
      maxPrice: ceiling < 25000 ? ceiling : undefined,
      sort: SORT_MAP[sort] || "-createdAt",
      page,
      limit: 12,
    })
      .then((res) => {
        if (!active) return;
        setProducts(res.products);
        setTotal(res.total);
        setPages(res.pages || 1);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Failed to load products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [categorySlug, debouncedQuery, ceiling, sort, page]);

  if (categorySlug && categoriesLoaded && !category) {
    return <NotFound />;
  }

  const pageTitle = category ? `${category.title} Collection` : "Shop All Pieces";
  const pageDesc =
    category?.description ||
    "Explore the complete Veyora.lux collection across fragrance, belts, footwear, and refined accessories.";

  return (
    <>
      <SeoHead
        title={pageTitle}
        description={pageDesc}
        image={category?.image}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: pageTitle,
          description: pageDesc,
        }}
      />
      <section
        className={cls(
          "collection-banner",
          category && `collection-${category.slug}`,
        )}
      >
        {category?.image && (
          <img src={category.image} alt="" loading="eager" decoding="async" />
        )}
        <RevealOnScroll y={16}>
          <Breadcrumb
            items={[
              { label: "Shop", to: "/shop" },
              ...(category ? [{ label: category.title }] : []),
            ]}
          />
          <p className="eyebrow">THE VEYORA COLLECTION</p>
          <h1>
            {category?.title || "All pieces"}{" "}
            <em>{category ? "edit" : "to consider."}</em>
          </h1>
          <p>
            {category?.description ||
              "A considered selection across fragrance, accessories and everyday signatures."}
          </p>
        </RevealOnScroll>
      </section>
      <section className="section shop-section">
        <div className="shop-toolbar">
          <span>
            {loading
              ? "Loading collection…"
              : `${total} ${total === 1 ? "piece" : "pieces"}${debouncedQuery ? ` for “${debouncedQuery}”` : ""}`}
          </span>
          <button
            className="filter-mobile button button-outline"
            onClick={() => setFilterOpen(true)}
          >
            Filter &amp; sort
          </button>
          <label className="sort-control">
            Sort by{" "}
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="popular">Popularity</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
            <ChevronDown size={14} />
          </label>
        </div>
        <div className="shop-layout">
          <aside className="shop-sidebar">
            <p className="eyebrow">CATEGORIES</p>
            <Link className={!category ? "selected-filter" : ""} to="/shop">
              All pieces
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                className={
                  category?.slug === c.slug ? "selected-filter" : ""
                }
                to={`/shop/${c.slug}`}
              >
                {c.title}
              </Link>
            ))}
            <div className="filter-group">
              <p className="eyebrow">PRICE RANGE</p>
              <input
                type="range"
                min="2500"
                max="25000"
                step="500"
                value={ceiling}
                onChange={(e) => {
                  setCeiling(Number(e.target.value));
                  setPage(1);
                }}
              />
              <div className="filter-range">
                <span>{formatPrice(2500)}</span>
                <span>
                  {ceiling >= 25000 ? "All prices" : `Up to ${formatPrice(ceiling)}`}
                </span>
              </div>
            </div>
            <div className="filter-group">
              <label className="search-inline">
                <Search size={15} />
                <input
                  placeholder="Find a piece"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Filter products by search"
                />
              </label>
            </div>
          </aside>
          <div>
            <ProductGrid
              items={products}
              layout="shop"
              loading={loading}
              error={error}
              onRetry={loadProducts}
            />
            {pages > 1 && !loading && !error && (
              <div className="mt-10 flex items-center justify-center gap-4 text-[11px]">
                <button
                  className="button button-outline min-h-9 px-4"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <span className="text-[#68665f]">
                  Page {page} of {pages}
                </span>
                <button
                  className="button button-outline min-h-9 px-4"
                  disabled={page >= pages}
                  onClick={() => setPage((p) => Math.min(pages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
      {filterOpen && (
        <div
          className="drawer-backdrop"
          onClick={() => setFilterOpen(false)}
        >
          <aside
            className="filter-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-heading">
              <h2>Refine your search</h2>
              <button
                className="icon-button"
                onClick={() => setFilterOpen(false)}
                aria-label="Close filters"
              >
                <X />
              </button>
            </div>
            <p className="eyebrow">CATEGORY</p>
            <Link to="/shop" onClick={() => setFilterOpen(false)}>
              All pieces <ArrowRight size={15} />
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                to={`/shop/${c.slug}`}
                onClick={() => setFilterOpen(false)}
              >
                {c.title}
                <ArrowRight size={15} />
              </Link>
            ))}
            <p className="eyebrow">
              PRICE {ceiling >= 25000 ? "ALL" : `UP TO ${formatPrice(ceiling)}`}
            </p>
            <input
              type="range"
              min="2500"
              max="25000"
              step="500"
              value={ceiling}
              onChange={(e) => {
                setCeiling(Number(e.target.value));
                setPage(1);
              }}
            />
            <label className="eyebrow">SORT BY</label>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="popular">Popularity</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
            <button
              className="button button-dark"
              onClick={() => setFilterOpen(false)}
            >
              View {total} pieces
            </button>
          </aside>
        </div>
      )}
    </>
  );
}

export function SearchPage() {
  const { search } = useLocation();
  const initialQ = new URLSearchParams(search).get("q") || "";
  const [q, setQ] = useState(initialQ);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const runSearch = useCallback(async (term) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getProducts({
        search: term.trim() || undefined,
        limit: 24,
      });
      setResults(res.products);
      setTotal(res.total);
    } catch (err) {
      setError(err?.message || "Search failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      getProducts({
        search: q.trim() || undefined,
        limit: 24,
      })
        .then((res) => {
          if (!active) return;
          setResults(res.products);
          setTotal(res.total);
          setError(null);
        })
        .catch((err) => {
          if (!active) return;
          setError(err?.message || "Search failed.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [q]);

  return (
    <>
      <SeoHead
        title={q ? `Search: ${q}` : "Search the Collection"}
        description="Search the Veyora.lux collection for perfumes, belts, footwear, and signature accessories."
      />
      <div className="simple-head">
        <Breadcrumb items={[{ label: "Search" }]} />
        <p className="eyebrow">FIND YOUR VEYORA PIECE</p>
        <h1>
          Search <em>the collection.</em>
        </h1>
        <form
          className="large-search"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/search?q=${encodeURIComponent(q)}`);
          }}
        >
          <Search />
          <input
            autoFocus
            aria-label="Search collection"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Try ‘amber’, ‘belt’ or ‘leather’"
          />
          <button
            className="text-button"
            type="submit"
            aria-label="Submit search"
          >
            Search
          </button>
        </form>
      </div>
      <section className="section shop-section">
        <div className="shop-toolbar">
          <span>
            {loading
              ? "Searching…"
              : `${total} results ${q ? `for “${q}”` : "across the collection"}`}
          </span>
        </div>
        <ProductGrid
          items={results}
          loading={loading}
          error={error}
          onRetry={() => runSearch(q)}
        />
      </section>
    </>
  );
}

export default ShopPage;
