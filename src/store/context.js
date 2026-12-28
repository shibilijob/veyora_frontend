import { createContext, useContext } from "react";
import { useStore } from "zustand";

export const StoreContext = createContext(null);

export function useScopedStore(name, selector) {
  const stores = useContext(StoreContext);
  return useStore(stores[name], selector);
}
