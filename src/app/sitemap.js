import { absolute } from "../lib/metadata";
import { readCategories, readProducts, validSlug } from "../services/serverCatalog";

export const dynamic = "force-dynamic";

export default async function sitemap() {
  const paths = new Set(["/", "/shop", "/about", "/contact", "/shipping-returns", "/privacy", "/terms"]);
  const params = { limit: 100, sort: "_id" };
  const [categories, first] = await Promise.all([readCategories(), readProducts(params)]);
  for (const category of categories) {
    if (category.isActive && validSlug(category.slug)) paths.add("/shop/" + category.slug);
  }
  for (let page = 1; page <= first.pages; page++) {
    const { products } = page === 1 ? first : await readProducts({ ...params, page });
    for (const product of products) {
      if (validSlug(product.slug)) paths.add("/product/" + product.slug);
    }
  }
  return Array.from(paths, (path) => ({ url: absolute(path) }));
}
