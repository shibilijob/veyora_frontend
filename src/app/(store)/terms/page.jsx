import { pageMeta } from "../../../lib/metadata";
import { InfoPage } from "../../../views/BrandPages";

export const metadata = pageMeta("/terms", "Terms & Conditions", "Review pricing, taxes and terms for shopping with Veyora.lux.");

export default function Page() {
  return <InfoPage type="terms" />;
}
