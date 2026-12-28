import "server-only";
import bag from "../assets/veyora_bag.png";

export const site = new URL(process.env.SITE_URL || "http://localhost:5173");
export const absolute = (path) => new URL(path, site).href;
const brand = "VEYORA.LUX";

export function mediaUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value, site);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}

export function pageMeta(path, name, description, image, noindex = false) {
  const url = absolute(path);
  const title = name + " | " + brand;
  const photo = mediaUrl(image);
  const images = [{ url: photo || absolute(bag.src), alt: photo ? name : brand + " shopping bag" }];
  description = description?.trim().replace(/\s+/g, " ") || name + " at " + brand;
  if (description.length > 170) description = description.slice(0, 167).trimEnd() + "…";
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: !noindex, follow: !noindex },
    openGraph: { type: "website", locale: "en_IN", siteName: brand, title, description, url, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function privateMeta(path, title, description) {
  return pageMeta(path, title, description, null, true);
}

export function collectionMeta(category) {
  return category
    ? pageMeta("/shop/" + category.slug, category.title + " Collection",
        category.description || "Discover the " + category.title + " collection at Veyora.lux.", category.image)
    : pageMeta("/shop", "Shop All Pieces",
        "Explore the complete Veyora.lux collection across fragrance, belts, footwear, and refined accessories.");
}
