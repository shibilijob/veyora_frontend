import { adminApi } from "../api/adminApi.js";
import { normalizeCategory, normalizeProduct } from "./catalogService";

function normalizeAdminProduct(product) {
  const base = normalizeProduct(product);
  if (!base) return null;
  const imageItems = (product.images || [])
    .map((img) =>
      typeof img === "string"
        ? { url: img, publicId: "" }
        : { url: img?.url || "", publicId: img?.publicId || "" }
    )
    .filter((img) => img.url);

  return {
    ...base,
    imageItems,
    isActive: product.isActive ?? true,
    categoryId:
      typeof product.category === "object" && product.category !== null
        ? product.category._id || product.category.id || ""
        : product.category || "",
  };
}

export async function getAdminProducts(params = {}, signal) {
  const res = await adminApi.getProducts(params, signal);
  const raw = Array.isArray(res?.products) ? res.products : [];
  return {
    products: raw.map(normalizeAdminProduct).filter(Boolean),
    total: res?.total ?? raw.length,
    page: res?.page ?? 1,
    pages: res?.pages ?? 1,
  };
}

function normalizeAdminCategory(category) {
  const base = normalizeCategory(category);
  if (!base) return null;
  const imagePublicId =
    typeof category.image === "object" && category.image !== null
      ? category.image.publicId || ""
      : "";
  return {
    ...base,
    imagePublicId,
  };
}

export async function getAdminCategories() {
  const res = await adminApi.getCategories();
  const raw = Array.isArray(res?.data) ? res.data : [];
  return raw.map(normalizeAdminCategory).filter(Boolean);
}

export async function createAdminCategory(payload) {
  const res = await adminApi.createCategory(payload);
  return normalizeAdminCategory(res?.data);
}

export async function updateAdminCategory(id, payload) {
  const res = await adminApi.updateCategory(id, payload);
  return normalizeAdminCategory(res?.data);
}

export async function deleteAdminCategory(id) {
  return adminApi.deleteCategory(id);
}

export async function uploadAdminCategoryImage(file, onProgress) {
  const res = await adminApi.uploadCategoryImage(file, onProgress);
  return res?.data;
}

export async function deleteAdminCategoryImage(publicId) {
  return adminApi.deleteCategoryImage(publicId);
}

export async function createAdminProduct(payload) {
  const res = await adminApi.createProduct(payload);
  return normalizeAdminProduct(res?.data);
}

export async function updateAdminProduct(id, payload) {
  const res = await adminApi.updateProduct(id, payload);
  return normalizeAdminProduct(res?.data);
}

export async function deleteAdminProduct(id) {
  return adminApi.deleteProduct(id);
}

export async function uploadAdminProductImages(files, onProgress) {
  const res = await adminApi.uploadProductImages(files, onProgress);
  return Array.isArray(res?.data) ? res.data : [];
}

export async function deleteAdminUploadedImage(publicId) {
  return adminApi.deleteUploadedImage(publicId);
}

export async function getAdminUsers(params = {}, signal) {
  const res = await adminApi.getUsers(params, signal);
  return Array.isArray(res?.data) ? res.data : [];
}

export async function blockAdminUser(id) {
  const res = await adminApi.blockUser(id);
  return res?.data;
}

export async function unblockAdminUser(id) {
  const res = await adminApi.unblockUser(id);
  return res?.data;
}

export async function getAdminOrders(params = {}) {
  const res = await adminApi.getOrders(params);
  return {
    orders: Array.isArray(res?.orders) ? res.orders : [],
    total: res?.total ?? 0,
    page: res?.page ?? 1,
    pages: res?.pages ?? 1,
  };
}

export async function updateAdminOrderStatus(id, status) {
  const res = await adminApi.updateOrderStatus(id, status);
  return res?.data;
}
