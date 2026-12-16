import { useEffect, useState } from "react";
import {
  ArrowRight,
  Heart,
  Home,
  LogIn,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { useAuthStore } from "../../store/useAuthStore";
import { useCatalogStore } from "../../store/useCatalogStore";
import { useShopStore } from "../../store/useShopStore";
import { ScrollProgress } from "./MotionPrimitives";
import brandLogo from "../../assets/logo_tight.png";

export function Header() {
  const count = useShopStore((state) =>
    state.cart.reduce((sum, line) => sum + line.quantity, 0),
  );
  const wishCount = useShopStore((state) => state.wishlist.length);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const user = useAuthStore((state) => state.user);
  const { pathname } = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const firstName = user?.name ? user.name.trim().split(/\s+/)[0] : "Account";
  const accountPath = isAuthenticated ? "/account" : "/login";

  function submitSearch(event) {
    event.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query)}`);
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
            to="/"
            aria-label="Home"
          >
            <Home size={19} />
          </Link>
          <nav
            className="flex items-center gap-[30px] max-[700px]:hidden"
            aria-label="Main navigation"
          >
            <Link
              to="/"
              aria-label="Home"
              className={`relative flex h-[76px] items-center text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] ${pathname === "/" ? "after:absolute after:bottom-[22px] after:left-0 after:right-0 after:h-0.5 after:bg-[#389fa4] after:content-['']" : ""}`}
            >
              <Home size={17} />
            </Link>
            <Link
              to="/shop"
              className={`relative flex h-[76px] items-center text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] ${pathname.startsWith("/shop") || pathname.startsWith("/product") || pathname === "/search" ? "after:absolute after:bottom-[22px] after:left-0 after:right-0 after:h-0.5 after:bg-[#389fa4] after:content-['']" : ""}`}
            >
              Shop
            </Link>
            <Link
              to="/about"
              className={`relative flex h-[76px] items-center text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] ${pathname === "/about" ? "after:absolute after:bottom-[22px] after:left-0 after:right-0 after:h-0.5 after:bg-[#389fa4] after:content-['']" : ""}`}
            >
              Our story
            </Link>
            {isAuthenticated && user?.role === "admin" && (
              <Link
                to="/admin"
                className={`relative flex h-[76px] items-center text-[11px] tracking-[.1em] text-[#8fd0d1] hover:text-white focus-visible:outline-2 focus-visible:outline-[#389fa4] ${pathname.startsWith("/admin") ? "after:absolute after:bottom-[22px] after:left-0 after:right-0 after:h-0.5 after:bg-[#389fa4] after:content-['']" : ""}`}
              >
                Admin
              </Link>
            )}
          </nav>
          <Link
            to="/"
            className="flex items-center justify-self-center"
            aria-label="Veyora.lux home"
          >
            <img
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
              to="/wishlist"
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
              to={accountPath}
              aria-label={isAuthenticated ? `Account, ${firstName}` : "Login"}
            >
              {isAuthenticated ? <User size={19} /> : <LogIn size={19} />}
              <span>{isAuthenticated ? firstName : "Login"}</span>
            </Link>
            <Link
              className="relative inline-flex h-9 items-center justify-center gap-[7px] leading-none text-[11px] tracking-[.1em] text-white hover:text-[#8fd0d1] focus-visible:outline-2 focus-visible:outline-[#389fa4] max-[700px]:h-8 max-[700px]:p-1.5"
              to="/cart"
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
          to="/"
          aria-label="Home"
        >
          <Home className="h-[18px] w-[18px] stroke-[1.5]" />
          <small className="text-[8px] tracking-[.06em]">Home</small>
        </Link>
        <Link
          className="flex flex-col items-center justify-center gap-[3px] text-[#666259]"
          to={accountPath}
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
          to="/wishlist"
          aria-label={`Wishlist ${wishCount} items`}
        >
          <Heart className="h-[18px] w-[18px] stroke-[1.5]" />
          <small className="text-[8px] tracking-[.06em]">
            Wishlist{wishCount ? ` · ${wishCount}` : ""}
          </small>
        </Link>
        <Link
          className="flex flex-col items-center justify-center gap-[3px] text-[#666259]"
          to="/cart"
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

const DISPLAY_YEAR = new Date().getFullYear();

export function Footer() {
  const categories = useCatalogStore((state) => state.categories);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event) {
    event.preventDefault();
    if (email.includes("@")) setSubscribed(true);
  }

  return (
    <footer className="bg-[#203a36] px-[8.3%] pt-[68px] text-[#eeeae0] max-[700px]:px-[6%] max-[700px]:pt-11">
      <div className="mx-auto grid max-w-[1280px] grid-cols-[1.4fr_.8fr_.9fr_1.25fr] gap-12 pb-[54px] max-[1000px]:grid-cols-[1.1fr_.8fr_.9fr] max-[1000px]:gap-[35px] max-[700px]:grid-cols-2 max-[700px]:gap-x-5 max-[700px]:gap-y-[34px] max-[700px]:pb-8">
        <div className="max-[700px]:col-span-full">
          <Link to="/" className="text-[16px] tracking-[.15em]">
            VEYORA<span className="text-[10px] text-[#c2a46f]">.LUX</span>
          </Link>
          <p className="my-[17px] max-w-[245px] text-[11px] leading-[1.8] text-[#c5c6bd]">
            Thoughtful pieces for the moments that make a day yours.
          </p>
          <div className="flex gap-4 text-[10px] text-[#e4dbc8]">
            <Link to="/shop" className="hover:text-white">
              The Collection ↗
            </Link>
            <Link to="/about" className="hover:text-white">
              Journal ↗
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="mb-1.5 font-[var(--serif)] text-[17px]">Explore</h3>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            to="/shop"
          >
            Shop all
          </Link>
          {categories.map((category) => (
            <Link
              className="text-[11px] text-[#c5c6bd] hover:text-white"
              key={category.slug}
              to={`/shop/${category.slug}`}
            >
              {category.title}
            </Link>
          ))}
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            to="/about"
          >
            Our story
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          <h3 className="mb-1.5 font-[var(--serif)] text-[17px]">
            Customer care
          </h3>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            to="/contact"
          >
            Contact
          </Link>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            to="/shipping-returns"
          >
            Shipping &amp; returns
          </Link>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            to="/account"
          >
            My account
          </Link>
          <Link
            className="text-[11px] text-[#c5c6bd] hover:text-white"
            to="/orders"
          >
            Order history
          </Link>
        </div>
        <div className="max-[440px] max-[1000px]:col-span-full">
          <p className="mb-2.5 text-[9px] tracking-[.2em] text-[#c2a46f]">
            A NOTE FROM VEYORA
          </p>
          <h3 className="font-[var(--serif)] text-[17px]">
            A little more considered.
          </h3>
          <p className="my-[10px] text-[11px] leading-[1.8] text-[#c5c6bd]">
            Occasional notes on new arrivals and the details behind them.
          </p>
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
        </div>
      </div>
      <div className="mx-auto flex min-h-[53px] max-w-[1280px] items-center justify-between border-t border-white/15 text-[9px] tracking-[.04em] text-[#b4beb7] max-[700px]:min-h-[66px] max-[700px]:flex-col max-[700px]:items-start max-[700px]:justify-center max-[700px]:gap-2 max-[700px]:py-3">
        <span>© {DISPLAY_YEAR} Veyora.lux. All rights reserved.</span>
        <div className="flex items-center gap-[19px] max-[700px]:gap-[13px]">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <span>India · INR ₹</span>
        </div>
      </div>
    </footer>
  );
}

export function Shell({ children }) {
  const { pathname } = useLocation();
  const checkSession = useAuthStore((state) => state.checkSession);
  const fetchCategories = useCatalogStore((state) => state.fetchCategories);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  useEffect(() => {
    let active = true;
    checkSession().then((user) => {
      if (active && user) {
        useShopStore.getState().syncFromBackend();
      }
    });
    return () => {
      active = false;
    };
  }, [checkSession]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <Header />
      <main className="min-h-[42vh]">{children}</main>
      <Footer />
    </MotionConfig>
  );
}
