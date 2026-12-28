import { privateMeta } from "../../../../lib/metadata";
import { AccountPage } from "../../../../views/AccountPages";

export const metadata = privateMeta("/account", "My Account", "Manage your Veyora profile, wishlist and orders.");

export default function Page() {
  return <AccountPage />;
}
