import { pageMeta } from "../../../lib/metadata";
import { AboutPage } from "../../../views/BrandPages";

export const metadata = pageMeta("/about", "Our Story", "Explore the story and perspective behind the Veyora.lux collection.");

export default function Page() {
  return <AboutPage />;
}
