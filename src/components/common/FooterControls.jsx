"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCatalogStore } from "../../store/useCatalogStore";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event) {
    event.preventDefault();
    if (email.includes("@")) setSubscribed(true);
  }

  return (
    <>
      <form
        className="flex max-w-[330px] border-b border-[#718079]"
        onSubmit={subscribe}
      >
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          className="min-w-0 flex-1 bg-transparent py-3 text-[11px] text-white outline-none placeholder:text-[#a7b0a9] focus-visible:outline-2 focus-visible:outline-[#389fa4]"
          id="newsletter-email"
          type="email"
          required
          placeholder="Your email address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button
          className="bg-transparent px-1.5 text-[#e8ddc9] hover:text-[#8fd0d1]"
          aria-label="Subscribe to newsletter"
        >
          <ArrowRight size={18} />
        </button>
      </form>
      <small
        className="mt-[9px] block text-[9px] text-[#9da79f]"
        aria-live="polite"
      >
        {subscribed
          ? "Thank you. You are on the list."
          : "Receive seasonal collection notes."}
      </small>
    </>
  );
}

// Home and collection pages already read active categories on the server.
export function CategorySeed({ categories }) {
  const seed = useCatalogStore((state) => state.seedCategories);
  const fetchCategories = useCatalogStore((state) => state.fetchCategories);
  useEffect(() => {
    if (categories) seed(categories);
    else fetchCategories();
  }, [categories, seed, fetchCategories]);
  return null;
}

export function FooterCategories() {
  const categories = useCatalogStore((state) => state.categories);
  const loaded = useCatalogStore((state) => state.categoriesLoaded);
  const fetchCategories = useCatalogStore((state) => state.fetchCategories);
  const pathname = usePathname();
  const anchor = useRef(null);
  useEffect(() => {
    if (loaded || pathname === "/" || /^\/shop(?:\/|$)/.test(pathname)) return;
    if (!window.IntersectionObserver) {
      fetchCategories();
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      fetchCategories();
    }, { rootMargin: "240px" });
    observer.observe(anchor.current);
    return () => observer.disconnect();
  }, [fetchCategories, loaded, pathname]);

  return (
    <>
      <Link ref={anchor} className="text-[11px] text-[#c5c6bd] hover:text-white" href="/shop">
        Shop all
      </Link>
      {categories.map((category) => (
        <Link
          className="text-[11px] text-[#c5c6bd] hover:text-white"
          key={category.slug}
          prefetch={false}
          href={`/shop/${category.slug}`}
        >
          {category.title}
        </Link>
      ))}
    </>
  );
}
