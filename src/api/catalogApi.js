import { catalogClient } from "./axiosInstance";

export const catalogApi = {
  getCategories: (params) =>
    catalogClient.get("/category", { params }).then((r) => r.data),
  getCategoryBySlug: (slug) =>
    catalogClient.get(`/category/${encodeURIComponent(slug)}`).then((r) => r.data),
  getProducts: (params) =>
    catalogClient.get("/product", { params }).then((r) => r.data),
  getProductBySlug: (slug) =>
    catalogClient.get(`/product/${encodeURIComponent(slug)}`).then((r) => r.data),
};
