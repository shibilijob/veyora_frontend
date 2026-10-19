import { categories, findProduct, products } from '../data/products';

// Replace these local data adapters with API calls when a catalog backend exists.
export const getProducts = () => products;
export const getCategories = () => categories;
export const getProductBySlug = (slug) => findProduct(slug);
export const getCategoryBySlug = (slug) => categories.find((category) => category.slug === slug);
