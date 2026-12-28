import { privateMeta } from "../../../../lib/metadata";
import { LoginPage } from "../../../../views/AccountPages";

export const metadata = privateMeta("/register", "Create Account", "Create a Veyora account to sync your bag, wishlist and orders.");

export default async function Page({ searchParams }) {
  const value = (await searchParams).redirect;
  const redirect = typeof value === "string" ? value : "";
  return <LoginPage register search={redirect ? "?redirect=" + encodeURIComponent(redirect) : ""} />;
}
