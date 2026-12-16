import { create } from "zustand";
import { getCategories } from "../services/catalogService";

export const useCatalogStore = create((set, get) => ({
  categories: [],
  categoriesLoaded: false,
  categoriesLoading: false,
  categoriesError: null,

  fetchCategories: async (force = false) => {
    const { categoriesLoaded, categoriesLoading } = get();
    if ((categoriesLoaded && !force) || categoriesLoading) return;

    set({ categoriesLoading: true, categoriesError: null });
    try {
      const categories = await getCategories();
      set({
        categories,
        categoriesLoaded: true,
        categoriesLoading: false,
      });
    } catch (err) {
      set({
        categoriesLoading: false,
        categoriesError: err?.message || "Failed to load categories.",
      });
    }
  },
}));
