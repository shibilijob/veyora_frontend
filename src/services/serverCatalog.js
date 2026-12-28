import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { normalizeCategory, normalizeProduct } from "./normalizeCatalog";

const base = (process.env.CATALOG_API_URL || process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api").replace(/\/+$/, "");

// Only anonymous catalog reads cross the server boundary.
async function request(path, params = {}, detail = false) {
  const url = new URL(base + path);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) url.searchParams.set(key, value);
  }
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  if (detail && response.status === 404) notFound();
  if (!response.ok) throw new Error("Catalog unavailable (" + response.status + ")");
  const result = await response.json();
  if (!result.success) throw new Error("Invalid catalog response");
  return result;
}

export const readCategories = cache(async () => {
  const { data } = await request("/category");
  return data.map(normalizeCategory).filter(Boolean);
});

export async function readProducts(params) {
  const { products, total, pages } = await request("/product", params);
  return { products: products.map(normalizeProduct).filter(Boolean), total, pages };
}

// Share the same record between metadata and page rendering for one request.
export function validSlug(slug) {
  return typeof slug === "string" && /^[a-z0-9-]+$/.test(slug);
}

async function detail(kind, slug, normalize) {
  if (!validSlug(slug)) notFound();
  const { data } = await request("/" + kind + "/" + slug, {}, true);
  if (!data || data.slug !== slug || data.isActive === false) notFound();
  return normalize(data);
}

export const readCategory = cache((slug) => detail("category", slug, normalizeCategory));
export const readProduct = cache((slug) => detail("product", slug, normalizeProduct));
