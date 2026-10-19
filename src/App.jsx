import { BrowserRouter, useLocation } from 'react-router-dom';
import { AboutPage, AccountPage, CartPage, CheckoutPage, HomePage, InfoPage, LoginPage, NotFound, OrderConfirmationPage, OrdersPage, ProductPage, SearchPage, Shell, ShopPage, WishlistPage } from './components/Storefront';

function RoutedApp() {
  const { pathname, search } = useLocation();
  let page;
  if (pathname === '/') page = <HomePage/>;
  else if (pathname === '/shop') page = <ShopPage/>;
  else if (pathname.startsWith('/shop/')) page = <ShopPage categorySlug={pathname.slice('/shop/'.length)}/>;
  else if (pathname.startsWith('/product/')) page = <ProductPage slug={pathname.slice('/product/'.length)}/>;
  else if (pathname === '/search') page = <SearchPage/>;
  else if (pathname === '/wishlist') page = <WishlistPage/>;
  else if (pathname === '/cart') page = <CartPage/>;
  else if (pathname === '/checkout') page = <CheckoutPage/>;
  else if (pathname === '/order-confirmation') page = <OrderConfirmationPage/>;
  else if (pathname === '/orders') page = <OrdersPage/>;
  else if (pathname === '/login') page = <LoginPage/>;
  else if (pathname === '/register') page = <LoginPage register/>;
  else if (pathname === '/forgot-password') page = <LoginPage forgot/>;
  else if (pathname === '/account') page = <AccountPage/>;
  else if (pathname === '/about') page = <AboutPage/>;
  else if (pathname === '/contact' || pathname === '/shipping-returns' || pathname === '/privacy' || pathname === '/terms') page = <InfoPage type={pathname.slice(1)}/>;
  else page = <NotFound/>;
  return <Shell key={`${pathname}${search}`}>{page}</Shell>;
}

export default function App() { return <BrowserRouter><RoutedApp/></BrowserRouter>; }
