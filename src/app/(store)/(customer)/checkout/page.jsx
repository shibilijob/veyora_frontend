import { privateMeta } from "../../../../lib/metadata";
import { CheckoutPage } from "../../../../views/shopping/CheckoutPage";

export const metadata = privateMeta("/checkout", "Checkout", "Confirm your delivery details and place your Veyora order.");

export default function Page() {
  return <CheckoutPage />;
}
