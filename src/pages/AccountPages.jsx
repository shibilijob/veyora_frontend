import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useShopStore } from "../store/useShopStore";
import { Breadcrumb } from "../components/commen/StorefrontPrimitives";
import { RevealOnScroll } from "../components/commen/MotionPrimitives";
import { SeoHead } from "../components/commen/SeoHead";

function getSafeRedirect(search) {
  const target = new URLSearchParams(search).get("redirect");
  if (target && target.startsWith("/") && !target.startsWith("//")) {
    return target;
  }
  return "/";
}

export function LoginPage({ register = false, forgot = false }) {
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const login = useAuthStore((s) => s.login);
  const registerUser = useAuthStore((s) => s.register);
  const { search } = useLocation();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;

    const fields = new FormData(e.currentTarget);
    const name = String(fields.get("name") || "").trim();
    const email = String(fields.get("email") || "").trim();
    const phone = String(fields.get("phone") || "").trim();
    const password = String(fields.get("password") || "");
    const confirmPassword = String(fields.get("confirmPassword") || "");

    if (forgot) {
      setNotice(
        "Please contact concierge@veyora.lux from your registered email address for account recovery assistance.",
      );
      setError("");
      return;
    }

    if (register && password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");
    setNotice("");

    const result = register
      ? await registerUser({ name, email, password, phone })
      : await login({ email, password });

    if (!result.ok) {
      setLoading(false);
      setError(result.message || "Authentication failed.");
      return;
    }

    await useShopStore.getState().syncOnLogin();
    setLoading(false);
    navigate(getSafeRedirect(search), { replace: true });
  };

  return (
    <>
      <SeoHead
        title={
          forgot
            ? "Password Assistance"
            : register
              ? "Create Account"
              : "Sign In"
        }
        noindex
      />
      <div className="auth-page">
        <RevealOnScroll y={18} className="auth-panel">
          <Breadcrumb
            items={[
              {
                label: forgot
                  ? "Password assistance"
                  : register
                    ? "Create account"
                    : "Sign in",
              },
            ]}
          />
          <p className="eyebrow">A MORE PERSONAL VEYORA</p>
          <h1>
            {forgot
              ? "A fresh start."
              : register
                ? "Join the edit."
                : "Welcome back."}
          </h1>
          <p>
            {forgot
              ? "Enter your email address for password recovery guidance."
              : register
                ? "Create an account to sync your bag, wishlist, and orders."
                : "Sign in to access your account, orders, and saved pieces."}
          </p>
          <form onSubmit={submit} className="auth-form">
            {register && (
              <>
                <label>
                  Full name
                  <input
                    required
                    name="name"
                    minLength="2"
                    autoComplete="name"
                    placeholder="Your name"
                  />
                </label>
                <label>
                  Phone number (optional)
                  <input
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                  />
                </label>
              </>
            )}
            <label>
              Email address
              <input
                required
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </label>
            {!forgot && (
              <label>
                Password
                <div className="password-input">
                  <input
                    required
                    name="password"
                    minLength={register ? 8 : 1}
                    type={visible ? "text" : "password"}
                    autoComplete={
                      register ? "new-password" : "current-password"
                    }
                    placeholder={
                      register ? "At least 8 characters" : "Your password"
                    }
                  />
                  <button type="button" onClick={() => setVisible(!visible)}>
                    {visible ? "Hide" : "Show"}
                  </button>
                </div>
              </label>
            )}
            {register && (
              <label>
                Confirm password
                <div className="password-input">
                  <input
                    required
                    name="confirmPassword"
                    minLength="8"
                    type={visible ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter your password again"
                  />
                  <button type="button" onClick={() => setVisible(!visible)}>
                    {visible ? "Hide" : "Show"}
                  </button>
                </div>
              </label>
            )}
            {!register && !forgot && (
              <div className="remember-row">
                <label>
                  <input type="checkbox" defaultChecked /> Keep me signed in
                </label>
                <Link to="/forgot-password">Need help signing in?</Link>
              </div>
            )}
            <button
              className="button button-dark auth-submit"
              disabled={loading}
            >
              {loading
                ? "Please wait…"
                : register
                  ? "Create account"
                  : "Continue"}{" "}
              <ArrowRight size={15} />
            </button>
          </form>
          <p className="feedback" role="status">
            {error || notice}
          </p>
          {!forgot ? (
            <p className="auth-switch">
              {register ? "Already have an account?" : "New to Veyora.lux?"}{" "}
              <Link
                to={
                  register
                    ? `/login${search}`
                    : `/register${search}`
                }
              >
                {register ? "Sign in" : "Create an account"}
              </Link>
            </p>
          ) : (
            <p className="auth-switch">
              Remembered your password? <Link to="/login">Return to sign in</Link>
            </p>
          )}
        </RevealOnScroll>
      </div>
    </>
  );
}

export function AccountPage() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const initialized = useAuthStore((s) => s.initialized);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    useShopStore.getState().clearOnLogout();
    navigate("/");
  };

  const initial = user?.name ? user.name.trim()[0].toUpperCase() : "V.";

  return (
    <>
      <SeoHead title="My Account" noindex />
      <div className="simple-head">
        <Breadcrumb items={[{ label: "My account" }]} />
        <p className="eyebrow">YOUR VEYORA</p>
        <h1>
          My <em>account.</em>
        </h1>
        <p>
          {isAuthenticated
            ? "Manage your profile, saved pieces, and order history."
            : "Sign in to access your profile, saved wishlist, and order history."}
        </p>
      </div>
      <section className="section account-layout">
        <RevealOnScroll y={16}>
          <aside className="account-card">
            <div className="avatar">{initial}</div>
            <p className="eyebrow">
              {isAuthenticated ? "MEMBER PROFILE" : "GUEST ACCESS"}
            </p>
            <h2>
              {isAuthenticated ? user?.name || "Veyora Member" : "Welcome to Veyora"}
            </h2>
            <p>
              {!initialized
                ? "Checking session…"
                : isAuthenticated
                  ? user?.email
                  : "You are not signed in."}
            </p>
            {isAuthenticated && user?.phone && (
              <p className="mt-1 text-[10px] text-[#79756d]">{user.phone}</p>
            )}
            {isAuthenticated ? (
              <button
                className="button button-outline"
                onClick={handleLogout}
              >
                Sign out
              </button>
            ) : (
              <Link className="button button-dark" to="/login">
                Sign in <ArrowRight size={15} />
              </Link>
            )}
          </aside>
        </RevealOnScroll>
        <div className="account-links">
          {isAuthenticated && user?.role === "admin" && (
            <Link to="/admin">
              <span>
                <strong>Admin studio</strong>
                <small>Manage products, stock quantities, users, and orders</small>
              </span>
              <ArrowRight />
            </Link>
          )}
          <Link to="/orders">
            <span>
              <strong>Order history</strong>
              <small>Track placed orders and delivery updates</small>
            </span>
            <ArrowRight />
          </Link>
          <Link to="/wishlist">
            <span>
              <strong>Your wishlist</strong>
              <small>
                {isAuthenticated
                  ? "Pieces saved to your account"
                  : "Pieces saved while browsing"}
              </small>
            </span>
            <ArrowRight />
          </Link>
          <Link to="/cart">
            <span>
              <strong>Shopping bag</strong>
              <small>Review your selected pieces and proceed to checkout</small>
            </span>
            <ArrowRight />
          </Link>
          {!isAuthenticated && (
            <Link to="/register">
              <span>
                <strong>Create an account</strong>
                <small>Join Veyora.lux for synced bag, wishlist, and checkout</small>
              </span>
              <ArrowRight />
            </Link>
          )}
        </div>
      </section>
    </>
  );
}

export default AccountPage;
