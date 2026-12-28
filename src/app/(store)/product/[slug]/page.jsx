import { Suspense } from "react";
import { ProductPage } from "../../../../views/ProductPage";
import RelatedProducts from "../../../../views/RelatedProducts";
import { readProduct } from "../../../../services/serverCatalog";
import { pageMeta } from "../../../../lib/metadata";
import { ProductSchema, BreadcrumbSchema } from "../../../../lib/seo";

export async function generateMetadata({ params }) {
  const product = await readProduct((await params).slug);
  return pageMeta("/product/" + product.slug, product.name, product.description, product.images[0]);
}

export default async function Product({ params }) {
  const product = await readProduct((await params).slug);
  const items = [];
  if (product.categorySlug) items.push([product.category, "/shop/" + product.categorySlug]);
  items.push([product.name, "/product/" + product.slug]);
  return (
    <>
      <ProductSchema product={product} />
      <BreadcrumbSchema items={items} />
      <ProductPage key={product.slug} product={product} />
      <Suspense fallback={null}><RelatedProducts product={product} /></Suspense>
    </>
  );
}
