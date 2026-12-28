import { catalogApi } from "../api/catalogApi.js";
import { normalizeCategory, normalizeProduct } from "./normalizeCatalog.js";

export { normalizeCategory, normalizeProduct };

export async function getCategories(params = {}) {
  const res = await catalogApi.getCategories(params);
  const raw = Array.isArray(res?.data) ? res.data : [];
  return raw.map(normalizeCategory).filter(Boolean);
}

export async function getCategoryBySlug(slug) {
  const res = await catalogApi.getCategoryBySlug(slug);
  return normalizeCategory(res?.data);
}

export async function getProducts(params = {}, signal) {
  const res = await catalogApi.getProducts(params, signal);
  const raw = Array.isArray(res?.products) ? res.products : [];
  return {
    products: raw.map(normalizeProduct).filter(Boolean),
    total: res?.total ?? raw.length,
    page: res?.page ?? 1,
    pages: res?.pages ?? 1,
  };
}

export async function getProductBySlug(slug) {
  const res = await catalogApi.getProductBySlug(slug);
  return normalizeProduct(res?.data);
}
