import { HomePage } from "../../views/HomePage";
import { pageMeta } from "../../lib/metadata";
import { SiteSchema } from "../../lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta("/", "Fragrances, Belts & Accessories",
  "Discover pieces chosen to complete every look. Refined luxury across signature fragrances, belts, footwear, and accessories.");

export default function Home() {
  return <><SiteSchema /><HomePage /></>;
}
