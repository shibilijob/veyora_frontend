import { privateMeta } from "../../../../lib/metadata";
import { LoginPage } from "../../../../views/AccountPages";

export const metadata = privateMeta("/login", "Sign In", "Sign in to access your Veyora account.");

export default async function Page({ searchParams }) {
  const value = (await searchParams).redirect;
  const redirect = typeof value === "string" ? value : "";
  return <LoginPage search={redirect ? "?redirect=" + encodeURIComponent(redirect) : ""} />;
}
