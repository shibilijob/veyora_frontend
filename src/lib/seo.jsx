import { absolute, mediaUrl, site } from "./metadata";
import logo from "../assets/logo_tight.png";

const brand = "VEYORA.LUX";
const organization = absolute("/#organization");

export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", ...data })
          .replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function SiteSchema() {
  return (
    <JsonLd data={{
      "@graph": [
        { "@type": "Organization", "@id": organization, name: brand, url: site.href, logo: absolute(logo.src) },
        {
          "@type": "WebSite", "@id": absolute("/#website"), publisher: { "@id": organization }, name: brand, url: site.href,
          potentialAction: {
            "@type": "SearchAction",
            target: absolute("/search") + "?q={search_term_string}",
            "query-input": "required name=search_term_string",
          },
        },
      ],
    }} />
  );
}

export function BreadcrumbSchema({ items = [], shop = true }) {
  const trail = [["Home", "/"], ...(shop ? [["Shop", "/shop"]] : []), ...items];
  return <JsonLd data={{
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({
      "@type": "ListItem", position: i + 1, name, item: absolute(path),
    })),
  }} />;
}

export function ProductSchema({ product }) {
  const url = absolute("/product/" + product.slug);
  const images = product.images.map(mediaUrl).filter(Boolean);
  return <JsonLd data={{
    "@type": "Product", "@id": url + "#product", url,
    name: product.name,
    ...(images.length && { image: images }),
    description: product.description,
    ...(product.sku && { sku: product.sku }),
    offers: {
      "@type": "Offer",
      seller: { "@type": "Organization", "@id": organization, name: brand },
      priceCurrency: "INR",
      price: product.price,
      availability: "https://schema.org/" + (product.stock > 0 ? "InStock" : "OutOfStock"),
      url,
    },
  }} />;
}
