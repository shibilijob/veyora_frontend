// Anonymous storefront reads share the Express query contract with SSR.
// Administrative reads and all mutations stay on the authenticated client.
const base = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api").replace(/\/+$/, "");

async function read(path, params, signal) {
  const url = new URL(base + path);
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  const timeout = AbortSignal.timeout(15000);
  const response = await fetch(url, {
    cache: "no-store",
    credentials: "omit",
    signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result?.success) {
    throw Object.assign(new Error(result?.message || "Unable to load the collection."), {
      status: response.status, data: result,
    });
  }
  return result;
}

export const catalogApi = {
  getCategories: (params) => read("/category", params),
  getCategoryBySlug: (slug) => read("/category/" + encodeURIComponent(slug)),
  getProducts: (params, signal) => read("/product", params, signal),
  getProductBySlug: (slug) => read("/product/" + encodeURIComponent(slug)),
};
