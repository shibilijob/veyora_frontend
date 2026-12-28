import { createStore } from "zustand/vanilla";
import { useScopedStore } from "./context";
import { getCategories } from "../services/catalogService";

export const useCatalogStore = (selector) => useScopedStore("catalog", selector);

export const createCatalogStore = () => createStore((set, get) => ({
  categories: [],
  categoriesLoaded: false,
  categoriesLoading: false,
  categoriesError: null,

  seedCategories: (categories) => set({
    categories, categoriesLoaded: true, categoriesError: null, categoriesLoading: false,
  }),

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
