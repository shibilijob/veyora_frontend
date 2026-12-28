"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Search, X } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { formatPrice } from "../utils/format";
import { getProducts } from "../services/catalogService";
import { listingParams } from "../services/listing";
import {
  Breadcrumb,
  ProductGrid,
} from "../components/common/StorefrontPrimitives";

export function ShopPage({ categories, categorySlug, initialSort, initial }) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sort, setSort] = useState(initialSort);
  const [ceiling, setCeiling] = useState(25000);
  const [page, setPage] = useState(1);
  const [filterOpen, setFilterOpen] = useState(false);

  const [revision, setRevision] = useState(0);
  const [response, setResponse] = useState(null);
  const isInitial = !response && !revision && sort === initialSort && !debouncedQuery && ceiling === 25000 && page === 1;
  const requestKey = JSON.stringify([categorySlug, sort, page, debouncedQuery, ceiling, revision]);
  const current = response?.key === requestKey ? response : null;
  const loading = !isInitial && !current;
  const error = !isInitial && current?.error;
  const { products, total, pages } = isInitial ? initial : current?.data || initial;

  useEffect(() => {
    if (query.trim() === debouncedQuery) return;
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [query, debouncedQuery]);

  useEffect(() => {
    if (isInitial) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      getProducts(listingParams(categorySlug, sort, page, debouncedQuery, ceiling), controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setResponse({ key: requestKey, data });
        })
        .catch((err) => {
          if (!controller.signal.aborted) setResponse({ key: requestKey, error: err.message || "Failed to load products." });
        });
    }, 100);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [categorySlug, debouncedQuery, ceiling, sort, page, isInitial, requestKey]);

  return (
    <>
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
            <Link className={!categorySlug ? "selected-filter" : ""} href="/shop">
              All pieces
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                className={
                  categorySlug === c.slug ? "selected-filter" : ""
                }
                prefetch={false}
                href={`/shop/${c.slug}`}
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
              onRetry={() => setRevision((n) => n + 1)}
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
            <Link href="/shop" onClick={() => setFilterOpen(false)}>
              All pieces <ArrowRight size={15} />
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                prefetch={false}
                href={`/shop/${c.slug}`}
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

export function SearchPage({ initialQ }) {
  const [q, setQ] = useState(initialQ);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const term = useSearchParams().get("q") || "";
  const [previousTerm, setPreviousTerm] = useState(initialQ);
  const [revision, setRevision] = useState(0);
  if (term !== previousTerm) {
    setPreviousTerm(term);
    setQ(term);
  }

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getProducts({ search: q.trim() || undefined, limit: 24 }, controller.signal);
        if (controller.signal.aborted) return;
        setResults(result.products);
        setTotal(result.total);
      } catch (err) {
        if (!controller.signal.aborted) setError(err?.message || "Search failed.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [q, revision]);

  return (
    <>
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
            if (q !== term) window.history.pushState(null, '', `/search?q=${encodeURIComponent(q)}`);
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
          onRetry={() => setRevision((value) => value + 1)}
        />
      </section>
    </>
  );
}

export default ShopPage;
