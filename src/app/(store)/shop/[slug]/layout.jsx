import { readCategory } from "../../../../services/serverCatalog";

// Resolve missing slugs before the loading boundary can commit a 200 response.
export default async function CategoryLayout({ params, children }) {
  await readCategory((await params).slug);
  return children;
}
