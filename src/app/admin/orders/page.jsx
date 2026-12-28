import { privateMeta } from "../../../lib/metadata";
import OrdersPanel from "./OrdersPanel";

export const metadata = privateMeta("/admin/orders", "Orders | Admin Studio", "Manage Veyora orders.");

export default function OrdersPage() {
  return <OrdersPanel />;
}
