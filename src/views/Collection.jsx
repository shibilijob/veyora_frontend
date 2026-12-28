import CatalogImage from "../components/CatalogImage";
import { Breadcrumb } from "../components/common/StorefrontPrimitives";
import { RevealOnScroll } from "../components/common/MotionPrimitives";
import { cardProduct } from "../services/normalizeCatalog";
import { CategorySeed } from "../components/common/FooterControls";
import { collectionMeta } from "../lib/metadata";
import { ShopPage } from "./ShopPages";
import { listingParams, sortKey } from "../services/listing";
import { readCategories, readProducts } from "../services/serverCatalog";
import { BreadcrumbSchema, JsonLd } from "../lib/seo";

export default async function Collection({ category, searchParams }) {
  const sort = sortKey((await searchParams).sort);
  const [categories, result] = await Promise.all([
    readCategories(),
    readProducts(listingParams(category?.slug, sort)),
  ]);
  const links = categories.map(({ title, slug }) => ({ title, slug }));
  const meta = collectionMeta(category);
  return (
    <>
      <BreadcrumbSchema items={category ? [[category.title, "/shop/" + category.slug]] : []} />
      <JsonLd data={{ "@type": "CollectionPage", name: meta.title, description: meta.description }} />
      <CategorySeed categories={links} />
      <section
        className={category ? "collection-banner collection-" + category.slug : "collection-banner"}
      >
        {category?.image && (
          <CatalogImage width={800} height={400} sizes="(max-width: 700px) 68vw, 48vw" src={category.image} alt="" loading="eager" fetchPriority="high" decoding="async" />
        )}
        <RevealOnScroll y={16}>
          <Breadcrumb
            items={[
              { label: "Shop", to: "/shop" },
              ...(category ? [{ label: category.title }] : []),
            ]}
          />
          <p className="eyebrow">THE VEYORA COLLECTION</p>
          <h1>
            {category?.title || "All pieces"}{" "}
            <em>{category ? "edit" : "to consider."}</em>
          </h1>
          <p>
            {category?.description ||
              "A considered selection across fragrance, accessories and everyday signatures."}
          </p>
        </RevealOnScroll>
      </section>
      <ShopPage key={(category?.slug || "") + ":" + sort}
        categories={links} categorySlug={category?.slug} initialSort={sort}
        initial={{ ...result, products: result.products.map(cardProduct) }} />
    </>
  );
}
