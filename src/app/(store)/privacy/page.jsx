import { pageMeta } from "../../../lib/metadata";
import { InfoPage } from "../../../views/BrandPages";

export const metadata = pageMeta("/privacy", "Privacy Notice", "Learn how Veyora handles personal details, saved pieces and order information.");

export default function Page() {
  return <InfoPage type="privacy" />;
}
