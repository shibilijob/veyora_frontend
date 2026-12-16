import { lazy, Suspense } from "react";
import { BrowserRouter, useLocation } from "react-router-dom";
import { Shell } from "./components/commen/SiteLayout";

const HomePage = lazy(() =>
  import("./pages/HomePage").then((m) => ({ default: m.HomePage })),
);
const ShopPage = lazy(() =>
  import("./pages/ShopPages").then((m) => ({ default: m.ShopPage })),
);
const SearchPage = lazy(() =>
  import("./pages/ShopPages").then((m) => ({ default: m.SearchPage })),
);
const ProductPage = lazy(() =>
  import("./pages/ProductPage").then((m) => ({ default: m.ProductPage })),
);
const WishlistPage = lazy(() =>
  import("./pages/ShoppingPages").then((m) => ({ default: m.WishlistPage })),
);
const CartPage = lazy(() =>
  import("./pages/ShoppingPages").then((m) => ({ default: m.CartPage })),
);
const CheckoutPage = lazy(() =>
  import("./pages/ShoppingPages").then((m) => ({ default: m.CheckoutPage })),
);
const OrderConfirmationPage = lazy(() =>
  import("./pages/ShoppingPages").then((m) => ({
    default: m.OrderConfirmationPage,
  })),
);
const OrdersPage = lazy(() =>
  import("./pages/ShoppingPages").then((m) => ({ default: m.OrdersPage })),
);
const LoginPage = lazy(() =>
  import("./pages/AccountPages").then((m) => ({ default: m.LoginPage })),
);
const AccountPage = lazy(() =>
  import("./pages/AccountPages").then((m) => ({ default: m.AccountPage })),
);
const AdminPage = lazy(() =>
  import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const AboutPage = lazy(() =>
  import("./pages/BrandPages").then((m) => ({ default: m.AboutPage })),
);
const InfoPage = lazy(() =>
  import("./pages/BrandPages").then((m) => ({ default: m.InfoPage })),
);
const NotFound = lazy(() =>
  import("./pages/BrandPages").then((m) => ({ default: m.NotFound })),
);

function PageLoader() {
  return (
    <div
      className="section flex min-h-[52vh] flex-col items-center justify-center gap-3 text-center"
      role="status"
      aria-live="polite"
    >
      <span className="animate-pulse font-[var(--serif)] text-4xl italic text-[#a88f67]">
        V.
      </span>
      <p className="eyebrow">LOADING VEYORA.LUX</p>
    </div>
  );
}

function RoutedApp() {
  const { pathname, search } = useLocation();
  let page;
  if (pathname === "/") page = <HomePage />;
  else if (pathname === "/shop") page = <ShopPage />;
  else if (pathname.startsWith("/shop/"))
    page = <ShopPage categorySlug={pathname.slice("/shop/".length)} />;
  else if (pathname.startsWith("/product/"))
    page = <ProductPage slug={pathname.slice("/product/".length)} />;
  else if (pathname === "/search") page = <SearchPage />;
  else if (pathname === "/wishlist") page = <WishlistPage />;
  else if (pathname === "/cart") page = <CartPage />;
  else if (pathname === "/checkout") page = <CheckoutPage />;
  else if (pathname === "/order-confirmation") page = <OrderConfirmationPage />;
  else if (pathname === "/orders") page = <OrdersPage />;
  else if (pathname === "/login") page = <LoginPage />;
  else if (pathname === "/register") page = <LoginPage register />;
  else if (pathname === "/forgot-password") page = <LoginPage forgot />;
  else if (pathname === "/account") page = <AccountPage />;
  else if (pathname === "/admin" || pathname.startsWith("/admin/"))
    page = <AdminPage />;
  else if (pathname === "/about") page = <AboutPage />;
  else if (
    pathname === "/contact" ||
    pathname === "/shipping-returns" ||
    pathname === "/privacy" ||
    pathname === "/terms"
  )
    page = <InfoPage type={pathname.slice(1)} />;
  else page = <NotFound />;

  return (
    <Shell>
      <Suspense fallback={<PageLoader />}>
        <div key={`${pathname}${search}`}>{page}</div>
      </Suspense>
    </Shell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <RoutedApp />
    </BrowserRouter>
  );
}
