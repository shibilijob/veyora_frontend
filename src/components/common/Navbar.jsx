"use client";

import { useState } from "react";
import {
  Heart,
  Home,
  LogIn,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "../../store/useAuthStore";
import { useShopStore } from "../../store/useShopStore";
import brandLogo from "../../assets/logo_tight.png";

export function Header() {
  const count = useShopStore((state) =>
    state.cart.reduce((sum, line) => sum + line.quantity, 0),
  );
  const wishCount = useShopStore((state) => state.wishlist.length);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const firstName = useAuthStore((state) => state.user?.name?.trim().split(/\s+/)[0] || "Account");
  const isAdmin = useAuthStore((state) => state.user?.role === "admin");
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();

  const accountPath = isAuthenticated ? "/account" : "/login";

  function submitSearch(event) {
    event.preventDefault();
    router.push(`/search?q=${encodeURIComponent(query)}`);
    setSearchOpen(false);
  }

  return (
    <>
      <div className="flex h-8 items-center justify-center bg-[#f7f5f0] px-3 text-center text-[10px] tracking-[.11em] text-[#173a37] max-[700px]:h-[29px] max-[700px]:text-[8px] max-[700px]:tracking-[.07em]">
        A considered collection for the everyday{" "}
        <span className="mx-2.5 text-[#c9ad78]">·</span> Discover Veyora.lux
      </div>
      <header className="sticky top-0 z-30 border-b border-white/15 bg-[#173a37]/[.98] text-[#f7f5f0] backdrop-blur-xl">
        <div className="mx-auto grid h-[76px] w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-[6.1%] max-[1000px]:px-[4%] max-[700px]:h-[58px] max-[700px]:grid-cols-[38px_minmax(0,1fr)_38px] max-[700px]:px-[15px]">
          <Link
            className="hidden items-center text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] max-[700px]:flex"
            href="/"
            aria-label="Home"
          >
            <Home size={19} />
          </Link>
          <nav
            className="flex items-center gap-[30px] max-[700px]:hidden"
            aria-label="Main navigation"
          >
            <Link
              href="/"
              aria-label="Home"
              className={`relative flex h-[76px] items-center text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] ${pathname === "/" ? "after:absolute after:bottom-[22px] after:left-0 after:right-0 after:h-0.5 after:bg-[#389fa4] after:content-['']" : ""}`}
            >
              <Home size={17} />
            </Link>
            <Link
              href="/shop"
              className={`relative flex h-[76px] items-center text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] ${pathname.startsWith("/shop") || pathname.startsWith("/product") || pathname === "/search" ? "after:absolute after:bottom-[22px] after:left-0 after:right-0 after:h-0.5 after:bg-[#389fa4] after:content-['']" : ""}`}
            >
              Shop
            </Link>
            <Link
              href="/about"
              className={`relative flex h-[76px] items-center text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] ${pathname === "/about" ? "after:absolute after:bottom-[22px] after:left-0 after:right-0 after:h-0.5 after:bg-[#389fa4] after:content-['']" : ""}`}
            >
              Our story
            </Link>
            {isAuthenticated && isAdmin && (
              <Link
                href="/admin"
                className={`relative flex h-[76px] items-center text-[11px] tracking-[.1em] text-[#8fd0d1] hover:text-white focus-visible:outline-2 focus-visible:outline-[#389fa4] ${pathname.startsWith("/admin") ? "after:absolute after:bottom-[22px] after:left-0 after:right-0 after:h-0.5 after:bg-[#389fa4] after:content-['']" : ""}`}
              >
                Admin
              </Link>
            )}
          </nav>
          <Link
            href="/"
            className="flex items-center justify-self-center"
            aria-label="Veyora.lux home"
          >
            <Image loading="eager" sizes="(max-width: 700px) 108px, 132px"
              className="h-[42px] w-[132px] object-contain max-[700px]:h-[34px] max-[700px]:w-[108px]"
              src={brandLogo}
              alt="Veyora.lux"
              decoding="async"
            />
          </Link>
          <div className="flex items-center justify-self-end gap-[21px] max-[700px]:gap-0">
            <button
              className="flex items-center gap-[7px] border-0 bg-transparent p-[7px] text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] max-[700px]:hidden"
              aria-label="Search products"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search size={19} />
              <span>Search</span>
            </button>
            <Link
              className="relative flex items-center gap-[7px] text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] max-[700px]:hidden"
              href="/wishlist"
              aria-label={`Wishlist, ${wishCount} items`}
            >
              <Heart size={19} />
              <span>Saved</span>
              {wishCount > 0 && (
                <b className="grid h-[17px] min-w-[17px] place-items-center rounded-full bg-[#389fa4] text-[9px] font-medium leading-[17px] text-white">
                  {wishCount}
                </b>
              )}
            </Link>
            <Link
              className="relative flex items-center gap-[7px] text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] max-[700px]:hidden"
              href={accountPath}
              aria-label={isAuthenticated ? `Account, ${firstName}` : "Login"}
            >
              {isAuthenticated ? <User size={19} /> : <LogIn size={19} />}
              <span>{isAuthenticated ? firstName : "Login"}</span>
            </Link>
            <Link
              className="relative inline-flex h-9 items-center justify-center gap-[7px] leading-none text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] max-[700px]:h-8 max-[700px]:p-1.5"
              href="/cart"
              aria-label={`Shopping bag, ${count} items`}
            >
              <ShoppingBag
                size={19}
                className="block shrink-0 max-[700px]:h-[19px] max-[700px]:w-[19px]"
              />
              <span className="leading-none max-[700px]:hidden">Bag</span>
              <b className="grid h-[17px] min-w-[17px] shrink-0 place-items-center rounded-full bg-[#389fa4] text-[9px] font-medium leading-none text-white max-[700px]:absolute max-[700px]:-top-0.5 max-[700px]:-right-1 max-[700px]:h-[14px] max-[700px]:w-[14px] max-[700px]:min-w-[14px] max-[700px]:text-[8px]">
                {count}
              </b>
            </Link>
          </div>
        </div>
        <button
          className="hidden h-[34px] w-full items-center justify-center gap-2 border-0 border-t border-white/10 bg-transparent text-[10px] tracking-[.08em] text-[#e8eeeb] max-[700px]:flex"
          onClick={() => setSearchOpen(!searchOpen)}
        >
          <Search size={15} />
          <span className="font-[var(--serif)] text-[13px] italic tracking-[.02em]">
            Search the collection
          </span>
        </button>
        {searchOpen && (
          <form
            className="absolute top-full right-0 left-0 flex items-center gap-[14px] border-b border-white/15 bg-[#173a37] px-[max(6%,calc((100vw-1200px)/2))] py-[18px] text-white shadow-[0_15px_35px_#101b1a35]"
            onSubmit={submitSearch}
          >
            <Search size={18} />
            <input
              className="min-w-0 flex-1 border-0 border-b border-white/30 bg-transparent px-0.5 py-3 text-white outline-none placeholder:text-[#c4d1ce] focus-visible:outline-2 focus-visible:outline-[#389fa4]"
              aria-label="Search all products"
              placeholder="Search the collection"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoFocus
            />
            <button
              className="border-0 bg-transparent py-2 text-[12px] text-[#8fd0d1]"
              type="submit"
            >
              Search
            </button>
            <button
              className="grid place-items-center border-0 bg-transparent p-1.5 text-white focus-visible:outline-2 focus-visible:outline-[#389fa4]"
              aria-label="Close search"
              type="button"
              onClick={() => setSearchOpen(false)}
            >
              <X size={18} />
            </button>
          </form>
        )}
      </header>
      <nav
        className="fixed right-0 bottom-0 left-0 z-40 hidden h-[62px] grid-cols-4 border-t border-[#dcd8cf] bg-[#f9f8f4]/95 px-3 py-1.5 backdrop-blur-xl max-[700px]:grid"
        aria-label="Quick navigation"
      >
        <Link
          className="flex flex-col items-center justify-center gap-[3px] text-[#666259]"
          href="/"
          aria-label="Home"
        >
          <Home className="h-[18px] w-[18px] stroke-[1.5]" />
          <small className="text-[8px] tracking-[.06em]">Home</small>
        </Link>
        <Link
          className="flex flex-col items-center justify-center gap-[3px] text-[#666259]"
          href={accountPath}
          aria-label={isAuthenticated ? "Account" : "Login"}
        >
          {isAuthenticated ? (
            <User className="h-[18px] w-[18px] stroke-[1.5]" />
          ) : (
            <LogIn className="h-[18px] w-[18px] stroke-[1.5]" />
          )}
          <small className="text-[8px] tracking-[.06em]">
            {isAuthenticated ? "Account" : "Login"}
          </small>
        </Link>
        <Link
          className="flex flex-col items-center justify-center gap-[3px] text-[#666259]"
          href="/wishlist"
          aria-label={`Wishlist ${wishCount} items`}
        >
          <Heart className="h-[18px] w-[18px] stroke-[1.5]" />
          <small className="text-[8px] tracking-[.06em]">
            Wishlist{wishCount ? ` · ${wishCount}` : ""}
          </small>
        </Link>
        <Link
          className="flex flex-col items-center justify-center gap-[3px] text-[#666259]"
          href="/cart"
          aria-label={`Bag ${count} items`}
        >
          <ShoppingBag className="h-[18px] w-[18px] stroke-[1.5]" />
          <small className="text-[8px] tracking-[.06em]">
            Bag{count ? ` · ${count}` : ""}
          </small>
        </Link>
      </nav>
    </>
  );
}

export default Header;
