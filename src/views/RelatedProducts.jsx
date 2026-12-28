import { cardProduct } from "../services/normalizeCatalog";
import { readProducts } from "../services/serverCatalog";
import { ProductGrid } from "../components/common/StorefrontPrimitives";
import { RevealOnScroll } from "../components/common/MotionPrimitives";

export default async function RelatedProducts({ product }) {
  const result = await readProducts({ category: product.categorySlug || undefined, limit: 5 }).catch(() => null);
  const related = result?.products.filter((p) => p.id !== product.id).slice(0, 4);
  if (!related?.length) return null;
  return (
    <section className="section related-section">
      <RevealOnScroll>
        <div className="section-heading">
          <div>
            <p className="eyebrow">COMPLETE THE EDIT</p>
            <h2>
              More to <em>discover.</em>
            </h2>
          </div>
        </div>
      </RevealOnScroll>
      <ProductGrid items={related.map(cardProduct)} />
    </section>
  );
}
