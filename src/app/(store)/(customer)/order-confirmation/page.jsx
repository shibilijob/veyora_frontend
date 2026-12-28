import { privateMeta } from "../../../../lib/metadata";
import { OrderConfirmationPage } from "../../../../views/shopping/OrderConfirmationPage";

export const metadata = privateMeta("/order-confirmation", "Order Confirmation", "View details of your latest order.");

export default async function Page({ searchParams }) {
  const value = (await searchParams).id;
  const id = typeof value === "string" ? value : "";
  return <OrderConfirmationPage key={id} orderId={id} />;
}
