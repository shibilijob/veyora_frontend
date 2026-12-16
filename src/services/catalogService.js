import { catalogApi } from "../api";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function normalizeCategory(category) {
  if (!category) return null;
  const imageUrl =
    typeof category.image === "string"
      ? category.image
      : category.image?.url || "";

  return {
    id: category._id || category.id,
    _id: category._id || category.id,
    slug: category.slug,
    title: category.name || category.title || "",
    name: category.name || category.title || "",
    description: category.description || "",
    image: imageUrl,
    isActive: category.isActive ?? true,
  };
}

export function normalizeProduct(product) {
  if (!product) return null;
  const categoryName =
    typeof product.category === "object" && product.category !== null
      ? product.category.name || product.category.title || ""
      : product.category || "";
  const categorySlug =
    typeof product.category === "object" && product.category !== null
      ? product.category.slug || ""
      : categoryName.toLowerCase();

  const regularPrice = Number(product.price) || 0;
  const discountPrice = Number(product.discountPrice) || 0;
  const hasDiscount = discountPrice > 0 && discountPrice < regularPrice;
  const effectivePrice = hasDiscount ? discountPrice : regularPrice;
  const compareAt = hasDiscount ? regularPrice : null;

  const images = (product.images || [])
    .map((img) => (typeof img === "string" ? img : img?.url))
    .filter(Boolean);

  const createdMs = product.createdAt ? new Date(product.createdAt).getTime() : 0;
  const isRecent = createdMs > 0 && Date.now() - createdMs <= THIRTY_DAYS_MS;

  return {
    id: product._id || product.id,
    _id: product._id || product.id,
    slug: product.slug,
    name: product.title || product.name || "",
    title: product.title || product.name || "",
    description: product.description || "",
    category: categoryName,
    categorySlug,
    price: effectivePrice,
    regularPrice,
    discountPrice,
    compareAt,
    images,
    variants: Array.isArray(product.variants) ? product.variants : [],
    stock: product.stock ?? 0,
    sku: product.sku || "",
    featured: Boolean(product.isFeatured),
    newArrival: isRecent,
    ratingsAverage: product.ratingsAverage ?? 0,
    ratingsQuantity: product.ratingsQuantity ?? 0,
    notes: product.notes || "",
    color: product.color || "",
    details: product.details || "",
    createdAt: product.createdAt,
  };
}

export async function getCategories(params = {}) {
  const res = await catalogApi.getCategories(params);
  const raw = Array.isArray(res?.data) ? res.data : [];
  return raw.map(normalizeCategory).filter(Boolean);
}

export async function getCategoryBySlug(slug) {
  const res = await catalogApi.getCategoryBySlug(slug);
  return normalizeCategory(res?.data);
}

export async function getProducts(params = {}) {
  const res = await catalogApi.getProducts(params);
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
