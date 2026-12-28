import { privateMeta } from "../../../../lib/metadata";
import { SearchPage } from "../../../../views/ShopPages";

export const metadata = privateMeta("/search", "Search the Collection", "Search the Veyora collection for fragrances, belts, footwear and accessories.");

export default async function Page({ searchParams }) {
  const value = (await searchParams).q;
  const q = typeof value === "string" ? value : "";
  return <SearchPage key={q} initialQ={q} />;
}
