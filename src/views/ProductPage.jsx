import { cardProduct } from "../services/normalizeCatalog";
import { Plus } from "lucide-react";
import { formatPrice } from "../utils/format";
import { Gallery, PurchaseControls } from "../components/ProductControls";
import { Breadcrumb } from "../components/common/StorefrontPrimitives";
import { RevealOnScroll } from "../components/common/MotionPrimitives";

export function ProductPage({ product }) {
  return (
    <div className="section product-detail">
      <Breadcrumb
        items={[
          { label: "Shop", to: "/shop" },
          {
            label: product.category || "Collection",
            to: product.categorySlug
              ? `/shop/${product.categorySlug}`
              : "/shop",
          },
          { label: product.name },
        ]}
      />
      <div className="product-detail-grid">
        <RevealOnScroll y={18} className="gallery">
          <Gallery product={{ name: product.name, images: product.images }} />
        </RevealOnScroll>
        <RevealOnScroll y={18} delay={0.08} className="product-info">
          <p className="eyebrow">
            {(product.category || "Collection").toUpperCase()} · VEYORA.LUX
          </p>
          <h1>{product.name}</h1>
          <div className="price-row detail-price">
            <strong>{formatPrice(product.price)}</strong>
            {product.compareAt && (
              <>
                <del>{formatPrice(product.compareAt)}</del>
                <span className="sale-label">A considered offer</span>
              </>
            )}
          </div>
          <p className="product-description">{product.description}</p>
          {product.notes && (
            <div className="product-fact">
              <span>SCENT NOTES</span>
              <strong>{product.notes}</strong>
            </div>
          )}
          {product.color && (
            <div className="product-fact">
              <span>FINISH</span>
              <strong>{product.color}</strong>
            </div>
          )}
          {product.sku && (
            <div className="product-fact">
              <span>REFERENCE</span>
              <strong>{product.sku}</strong>
            </div>
          )}
          <PurchaseControls product={cardProduct(product)} />
          <div className="delivery-note">
            <span>DELIVERY</span>
            <p>
              Complimentary shipping on orders above ₹2,999. Standard delivery
              charge ₹99 across India.
            </p>
          </div>
          <details className="details-accordion">
            <summary>
              Product details <Plus size={15} />
            </summary>
            <p>{product.details || product.description}</p>
          </details>
          <details className="details-accordion">
            <summary>
              Care &amp; materials <Plus size={15} />
            </summary>
            <p>
              Store away from direct heat and moisture. Wipe hardware and
              surfaces gently with a soft dry cloth after wear.
            </p>
          </details>
        </RevealOnScroll>
      </div>
    </div>
  );
}

export default ProductPage;
