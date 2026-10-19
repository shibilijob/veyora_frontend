import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import {
  register as registerDemo,
  requestPasswordReset,
  signIn as signInDemo,
  signInWithGoogle,
} from "../services/authService";
import { Breadcrumb } from "../components/commen/StorefrontPrimitives";

export function LoginPage({ register = false, forgot = false }) {
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.reportValidity()) return;
    if (register) {
      const fields = new FormData(e.currentTarget);
      if (fields.get("password") !== fields.get("confirmPassword")) {
        setError("The passwords do not match.");
        return;
      }
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 200));
    const result = forgot
      ? await requestPasswordReset()
      : register
        ? await registerDemo()
        : await signInDemo();
    setLoading(false);
    setError(forgot ? "" : result.message);
    setNotice(forgot ? result.message : "");
  };
  return (
    <div className="auth-page">
      <div className="auth-panel">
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
            ? "Enter your email to see password reset options."
            : register
              ? "Create an account to keep your saved pieces close."
              : "Sign in to explore your account and saved pieces."}
        </p>
        <form onSubmit={submit} className="auth-form">
          {register && (
            <label>
              Full name
              <input
                required
                minLength="2"
                autoComplete="name"
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              required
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
                  autoComplete={register ? "new-password" : "current-password"}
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
                <input type="checkbox" /> Remember me
              </label>
              <Link to="/forgot-password">Forgot password?</Link>
            </div>
          )}
          <button className="button button-dark auth-submit" disabled={loading}>
            {loading ? "Please wait…" : forgot ? "Continue" : "Continue"}{" "}
            <ArrowRight size={15} />
          </button>
        </form>
        <p className="feedback" role="status">
          {error || notice}
        </p>
        {!forgot && (
          <>
            <div className="auth-divider">
              <span>OR</span>
            </div>
            <button
              className="google-button"
              onClick={async () => setError((await signInWithGoogle()).message)}
            >
              <span className="google-g">G</span> Continue with Google
            </button>
            <p className="auth-switch">
              {register ? "Already have an account?" : "New to Veyora.lux?"}{" "}
              <Link to={register ? "/login" : "/register"}>
                {register ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export function AccountPage() {
  const [logged, setLogged] = useState(false);
  return (
    <>
      <div className="simple-head">
        <Breadcrumb items={[{ label: "My account" }]} />
        <p className="eyebrow">YOUR VEYORA</p>
        <h1>
          My <em>account.</em>
        </h1>
        <p>Account features are a preview until secure sign-in is available.</p>
      </div>
      <section className="section account-layout">
        <aside className="account-card">
          <div className="avatar">V.</div>
          <p className="eyebrow">DEMO PROFILE</p>
          <h2>{logged ? "Veyora Guest" : "Welcome to Veyora"}</h2>
          <p>
            {logged ? "guest@example.com" : "Sign in is not connected yet."}
          </p>
          <button
            className="button button-outline"
            onClick={() => setLogged(!logged)}
          >
            {logged ? "Sign out of demo profile" : "Preview demo profile"}
          </button>
        </aside>
        <div className="account-links">
          <Link to="/orders">
            <span>
              <strong>Order history</strong>
              <small>View local demo orders</small>
            </span>
            <ArrowRight />
          </Link>
          <Link to="/wishlist">
            <span>
              <strong>Your wishlist</strong>
              <small>Pieces saved on this device</small>
            </span>
            <ArrowRight />
          </Link>
          <div>
            <span>
              <strong>Address book</strong>
              <small>
                Address details are entered at demo checkout and are not saved
                to a customer account.
              </small>
            </span>
          </div>
          <Link to="/login">
            <span>
              <strong>Sign in</strong>
              <small>
                Authentication will be connected in a future release.
              </small>
            </span>
            <ArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
