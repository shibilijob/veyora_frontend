import { apiClient } from "./axiosInstance";

export const adminApi = {
  // Products (existing product module)
  getProducts: (params, signal) =>
    apiClient
      .get("/product", { params: { includeInactive: "true", ...params }, signal })
      .then((r) => r.data),
  createProduct: (payload) =>
    apiClient.post("/product", payload).then((r) => r.data),
  updateProduct: (id, payload) =>
    apiClient
      .patch(`/product/${encodeURIComponent(id)}`, payload)
      .then((r) => r.data),
  deleteProduct: (id) =>
    apiClient.delete(`/product/${encodeURIComponent(id)}`).then((r) => r.data),
  uploadProductImages: (files, onUploadProgress) => {
    const formData = new FormData();
    Array.from(files).forEach((file) => {
      formData.append("images", file);
    });
    return apiClient
      .post("/product/upload-images", formData, {
        headers: { "Content-Type": undefined },
        timeout: 60000,
        onUploadProgress,
      })
      .then((r) => r.data);
  },
  deleteUploadedImage: (publicId) =>
    apiClient
      .delete("/product/upload-images", { data: { publicId } })
      .then((r) => r.data),

  // Categories (existing category module)
  getCategories: () =>
    apiClient
      .get("/category", { params: { includeInactive: "true" } })
      .then((r) => r.data),
  createCategory: (payload) =>
    apiClient.post("/category", payload).then((r) => r.data),
  updateCategory: (id, payload) =>
    apiClient
      .patch(`/category/${encodeURIComponent(id)}`, payload)
      .then((r) => r.data),
  deleteCategory: (id) =>
    apiClient.delete(`/category/${encodeURIComponent(id)}`).then((r) => r.data),
  uploadCategoryImage: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append("image", file);
    return apiClient
      .post("/category/upload-image", formData, {
        headers: { "Content-Type": undefined },
        timeout: 60000,
        onUploadProgress,
      })
      .then((r) => r.data);
  },
  deleteCategoryImage: (publicId) =>
    apiClient
      .delete("/category/upload-image", { data: { publicId } })
      .then((r) => r.data),

  // Users (existing auth module)
  getUsers: (params, signal) =>
    apiClient.get("/auth/users", { params, signal }).then((r) => r.data),
  blockUser: (id) =>
    apiClient
      .patch(`/auth/users/${encodeURIComponent(id)}/block`)
      .then((r) => r.data),
  unblockUser: (id) =>
    apiClient
      .patch(`/auth/users/${encodeURIComponent(id)}/unblock`)
      .then((r) => r.data),

  // Orders (existing order module)
  getOrders: (params) =>
    apiClient.get("/order/admin/all", { params }).then((r) => r.data),
  updateOrderStatus: (id, status) =>
    apiClient
      .patch(`/order/admin/${encodeURIComponent(id)}/status`, { status })
      .then((r) => r.data),
};
