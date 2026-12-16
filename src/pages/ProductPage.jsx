import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatPrice } from "../utils/format";
import { getProductBySlug, getProducts } from "../services/catalogService";
import { useShopStore } from "../store/useShopStore";
import {
  Breadcrumb,
  ProductGrid,
} from "../components/commen/StorefrontPrimitives";
import { RevealOnScroll } from "../components/commen/MotionPrimitives";
import { SeoHead } from "../components/commen/SeoHead";
import { NotFound } from "./BrandPages";

const cls = (...values) => values.filter(Boolean).join(" ");

export function ProductPage({ slug }) {
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [image, setImage] = useState(0);
  const [variant, setVariant] = useState("");
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const add = useShopStore((s) => s.addToCart);
  const saved = useShopStore((s) =>
    product ? s.wishlist.includes(product.id) : false,
  );
  const toggle = useShopStore((s) => s.toggleWishlist);
  const navigate = useNavigate();

  const loadProduct = useCallback(async () => {
    setLoading(true);
    setNotFound(false);
    setLoadError("");
    try {
      const prod = await getProductBySlug(slug);
      if (!prod) {
        setNotFound(true);
        return;
      }
      setProduct(prod);
      const relatedRes = await getProducts({
        category: prod.categorySlug || undefined,
        limit: 5,
      });
      setRelated(
        relatedRes.products.filter((p) => p.id !== prod.id).slice(0, 4),
      );
    } catch (err) {
      if (err?.status === 404) {
        setNotFound(true);
      } else {
        setLoadError(err?.message || "Unable to load this piece.");
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const prod = await getProductBySlug(slug);
        if (!active) return;
        if (!prod) {
          setNotFound(true);
          return;
        }
        setProduct(prod);
        const relatedRes = await getProducts({
          category: prod.categorySlug || undefined,
          limit: 5,
        });
        if (!active) return;
        setRelated(
          relatedRes.products.filter((p) => p.id !== prod.id).slice(0, 4),
        );
      } catch (err) {
        if (!active) return;
        if (err?.status === 404) {
          setNotFound(true);
        } else {
          setLoadError(err?.message || "Unable to load this piece.");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="section product-detail">
        <div className="product-detail-grid animate-pulse">
          <div className="gallery-main bg-[#e5e2d9]" />
          <div className="space-y-4 pt-4">
            <div className="h-3 w-1/3 bg-[#e5e2d9]" />
            <div className="h-10 w-3/4 bg-[#e5e2d9]" />
            <div className="h-6 w-1/4 bg-[#e5e2d9]" />
            <div className="h-24 w-full bg-[#e5e2d9]" />
            <div className="h-12 w-full bg-[#e5e2d9]" />
          </div>
        </div>
      </div>
    );
  }

  if (notFound) return <NotFound />;

  if (loadError || !product) {
    return (
      <section className="section text-center">
        <h1 className="font-[var(--serif)] text-3xl font-normal">
          Unable to load piece
        </h1>
        <p className="mt-3 mb-6 text-[12px] text-[#77736b]">{loadError}</p>
        <button className="button button-dark" onClick={loadProduct}>
          Try again <ArrowRight size={15} />
        </button>
      </section>
    );
  }

  const addItem = async () => {
    if (product.variants?.length && !variant) {
      setError("Please select an option to continue.");
      setMessage("");
      return;
    }
    if (!product.stock) {
      setError("This piece is currently unavailable.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await add(product, variant, qty);
      setMessage(`${product.name} has been added to your bag.`);
    } catch (err) {
      setError(err?.message || "Could not add this piece to your bag.");
    } finally {
      setBusy(false);
    }
  };

  const handleToggleWishlist = async () => {
    try {
      await toggle(product);
    } catch (err) {
      setError(err?.message || "Could not update your wishlist.");
    }
  };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    sku: product.sku || product.id,
    brand: {
      "@type": "Brand",
      name: "VEYORA.LUX",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: typeof window !== "undefined" ? window.location.href : "",
    },
  };

  return (
    <>
      <SeoHead
        title={product.name}
        description={product.description}
        image={product.images?.[0]}
        type="product"
        jsonLd={productJsonLd}
      />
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
            <div className="gallery-main">
              {product.images?.[image] ? (
                <img
                  src={product.images[image]}
                  alt={product.name}
                  decoding="async"
                />
              ) : (
                <div className="grid h-full w-full place-items-center font-[var(--serif)] text-4xl italic text-[#a88f67]">
                  V.
                </div>
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="gallery-thumbs">
                {product.images.map((src, i) => (
                  <button
                    key={src + i}
                    className={i === image ? "thumb-active" : ""}
                    onClick={() => setImage(i)}
                    aria-label={`View image ${i + 1} of ${product.name}`}
                  >
                    <img src={src} alt="" loading="lazy" decoding="async" />
                  </button>
                ))}
              </div>
            )}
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
            {product.variants?.length > 0 && (
              <fieldset className="variant-field">
                <legend>
                  {product.category === "Footwear" ||
                  product.category === "Perfumes"
                    ? "Select size"
                    : "Select option"}
                  {variant && <span> — {variant}</span>}
                </legend>
                <div className="variant-options">
                  {product.variants.map((v) => (
                    <button
                      type="button"
                      key={v}
                      className={variant === v ? "variant-selected" : ""}
                      onClick={() => {
                        setVariant(v);
                        setError("");
                      }}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            <div className="stock-line">
              <span className={product.stock ? "stock-dot" : "stock-dot out"} />
              {product.stock
                ? `${product.stock} available in stock`
                : "Currently unavailable"}
            </div>
            <div className="purchase-row">
              <div className="quantity-control">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={15} />
                </button>
                <span>{qty}</span>
                <button
                  onClick={() =>
                    setQty(Math.min(product.stock || 1, qty + 1))
                  }
                  aria-label="Increase quantity"
                >
                  <Plus size={15} />
                </button>
              </div>
              <button
                className="button button-dark add-bag"
                onClick={addItem}
                disabled={!product.stock || busy}
              >
                {busy ? "Adding…" : "Add to bag"} <ShoppingBag size={17} />
              </button>
              <button
                className={cls("icon-button detail-heart", saved && "is-saved")}
                aria-label={
                  saved ? "Remove from wishlist" : "Add to wishlist"
                }
                aria-pressed={saved}
                onClick={handleToggleWishlist}
              >
                <Heart size={19} fill={saved ? "currentColor" : "none"} />
              </button>
            </div>
            <p className="feedback" role="status">
              {error || message}
            </p>
            {message && (
              <button
                className="under-link"
                onClick={() => navigate("/cart")}
              >
                View your bag <ArrowRight size={15} />
              </button>
            )}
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
      {related.length > 0 && (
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
          <ProductGrid items={related} />
        </section>
      )}
    </>
  );
}

export default ProductPage;
