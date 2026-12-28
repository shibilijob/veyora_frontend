import { privateMeta } from "../../../../lib/metadata";
import { CartPage } from "../../../../views/shopping/CartPage";

export const metadata = privateMeta("/cart", "Your Bag", "Review your bag, quantities and estimated order total.");

export default function Page() {
  return <CartPage />;
}
