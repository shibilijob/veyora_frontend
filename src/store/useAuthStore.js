import { createStore } from "zustand/vanilla";
import { useScopedStore } from "./context.js";
import * as services from "../services/authService.js";

export const useAuthStore = (selector) => useScopedStore("auth", selector);

export function createAuthStore(api = services) {
  let operation = 0;
  return createStore((set, get) => {
    const commit = (user, source) => {
      const changed = user?.id !== get().user?.id;
      set({
        user, source, isAuthenticated: Boolean(user), initialized: true,
        loading: false, error: null, generation: get().generation + Number(changed),
      });
    };

    const authenticate = (method) => async (fields) => {
      const current = ++operation;
      set({ loading: true, error: null });
      try {
        const { user } = await api[method](fields);
        if (current !== operation) return { ok: false };
        commit(user, "login");
        return { ok: true, user };
      } catch (err) {
        const message = err.message || "Authentication failed.";
        if (current === operation) set({ loading: false, error: message });
        return { ok: false, message };
      }
    };

    return {
      user: null, generation: 0, isAuthenticated: false, initialized: false,
      loading: false, error: null,
      expire: () => {
        ++operation;
        commit(null, "expiry");
      },
      checkSession: async () => {
        if (get().loading) return get().user;
        const current = ++operation;
        set({ loading: true });
        try {
          const user = await api.getSession();
          if (current === operation) commit(user, "session");
        } catch {
          // Keep an unexpired identity on transient failures. Do not keep
          // showing private data past the last verified expiry while offline.
          if (current === operation && new Date(get().user?.sessionExpiresAt).getTime() <= Date.now()) {
            commit(null, "expiry");
            return null;
          }
          if (current === operation) set({
            loading: false, initialized: true, error: "Unable to verify your session. Please retry.",
          });
        }
        return get().user;
      },
      login: authenticate("signIn"),
      register: authenticate("register"),
      logout: async () => {
        const current = ++operation;
        set({ loading: true, error: null });
        try {
          await api.signOut();
          if (current !== operation) return false;
          commit(null, "logout");
          return true;
        } catch {
          if (current === operation) set({
            loading: false, error: "Sign out could not be confirmed. Please retry.",
          });
          return false;
        }
      },
    };
  });
}
