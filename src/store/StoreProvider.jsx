"use client";

import { useEffect, useState } from "react";
import { observeSession } from "../api/sessionObserver";
import { StoreContext } from "./context";
import { createAuthStore } from "./useAuthStore";
import { createShopStore } from "./useShopStore";
import { createCatalogStore } from "./useCatalogStore";

function createStores() {
  const auth = createAuthStore();
  return { auth, shop: createShopStore(auth), catalog: createCatalogStore() };
}

export function StoreProvider({ children }) {
  const [stores] = useState(createStores);

  useEffect(() => {
    const { auth, shop } = stores;
    if (!shop.persist.hasHydrated()) shop.persist.rehydrate();
    const stopObserving = observeSession(auth);
    const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel("veyora-session") : null;
    const refresh = () => {
      if (document.visibilityState === "visible") auth.getState().checkSession();
    };
    let expiryTimer;
    const scheduleExpiryCheck = (user) => {
      clearTimeout(expiryTimer);
      const expires = new Date(user?.sessionExpiresAt).getTime();
      if (!Number.isFinite(expires)) return;
      // Confirm expiry with the server in case another tab extended the cookie.
      const delay = Math.min(2147483647, Math.max(5000, expires - Date.now() + 1000));
      expiryTimer = setTimeout(() => auth.getState().checkSession(), delay);
    };
    scheduleExpiryCheck(auth.getState().user);
    const unsubscribe = auth.subscribe((state, previous) => {
      if (state.loading || !state.initialized) return;
      scheduleExpiryCheck(state.user);
      const changed = state.generation !== previous.generation;
      if (changed && previous.user) shop.getState().clearOnLogout();
      if (changed && state.source !== "session") channel?.postMessage("changed");
      if (changed && state.user && state.source === "session") shop.getState().syncOnLogin();
      if (!previous.initialized && !state.user) shop.getState().refreshGuestItems();
    });
    if (channel) channel.onmessage = () => auth.getState().checkSession();
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    if (!auth.getState().initialized) auth.getState().checkSession();
    return () => {
      clearTimeout(expiryTimer);
      unsubscribe();
      stopObserving();
      channel?.close();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [stores]);

  return <StoreContext.Provider value={stores}>{children}</StoreContext.Provider>;
}
