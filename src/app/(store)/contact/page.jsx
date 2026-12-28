import { pageMeta } from "../../../lib/metadata";
import { InfoPage } from "../../../views/BrandPages";

export const metadata = pageMeta("/contact", "Contact Us", "Contact the Veyora concierge for product guidance and order inquiries.");

export default function Page() {
  return <InfoPage type="contact" />;
}
