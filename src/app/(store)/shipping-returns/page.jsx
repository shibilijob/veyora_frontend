import { pageMeta } from "../../../lib/metadata";
import { InfoPage } from "../../../views/BrandPages";

export const metadata = pageMeta("/shipping-returns", "Shipping & Returns", "Explore delivery charges, shipping within India and our 14-day returns policy.");

export default function Page() {
  return <InfoPage type="shipping-returns" />;
}
