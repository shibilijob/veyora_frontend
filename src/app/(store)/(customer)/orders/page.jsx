import { privateMeta } from "../../../../lib/metadata";
import { OrdersPage } from "../../../../views/shopping/OrdersPage";

export const metadata = privateMeta("/orders", "Order History", "Track delivery and review your Veyora orders.");

export default function Page() {
  return <OrdersPage />;
}
