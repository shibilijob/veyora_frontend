import { privateMeta } from "../../../../lib/metadata";
import { WishlistPage } from "../../../../views/shopping/WishlistPage";

export const metadata = privateMeta("/wishlist", "Wishlist", "Revisit your saved Veyora pieces.");

export default function Page() {
  return <WishlistPage />;
}
