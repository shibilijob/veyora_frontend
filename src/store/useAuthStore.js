import { create } from "zustand";
import { getSession, register as registerUser, signIn as loginUser, signOut as logoutUser } from "../services/authService";

export const useAuthStore = create((set, get) => ({
  user: null,
  isAuthenticated: false,
  initialized: false,
  loading: false,
  error: null,

  checkSession: async () => {
    if (get().loading) return get().user;
    set({ loading: true, error: null });
    try {
      const user = await getSession();
      set({
        user,
        isAuthenticated: Boolean(user),
        initialized: true,
        loading: false,
      });
      return user;
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        initialized: true,
        loading: false,
      });
      return null;
    }
  },

  login: async ({ email, password }) => {
    set({ loading: true, error: null });
    try {
      const res = await loginUser({ email, password });
      set({
        user: res.user,
        isAuthenticated: true,
        initialized: true,
        loading: false,
      });
      return { ok: true, user: res.user };
    } catch (err) {
      const message = err?.message || "Unable to sign in.";
      set({ loading: false, error: message });
      return { ok: false, message };
    }
  },

  register: async ({ name, email, password, phone }) => {
    set({ loading: true, error: null });
    try {
      const res = await registerUser({ name, email, password, phone });
      set({
        user: res.user,
        isAuthenticated: true,
        initialized: true,
        loading: false,
      });
      return { ok: true, user: res.user };
    } catch (err) {
      const message = err?.message || "Unable to create account.";
      set({ loading: false, error: message });
      return { ok: false, message };
    }
  },

  logout: async () => {
    set({ loading: true, error: null });
    try {
      await logoutUser();
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        initialized: true,
        loading: false,
      });
    }
  },
}));
