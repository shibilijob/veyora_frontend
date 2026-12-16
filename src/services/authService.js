import { authApi, authClient } from "../api";

export async function signIn({ email, password }) {
  const data = await authApi.login({ email, password });
  return {
    ok: true,
    user: data.user,
    message: data.message || "Login successful",
  };
}

export async function register({ name, email, password, phone }) {
  const data = await authApi.register({ name, email, password, phone });
  return {
    ok: true,
    user: data.user,
    message: data.message || "User registered successfully",
  };
}

export async function signOut() {
  try {
    await authApi.logout();
  } catch {
    await authClient.signOut().catch(() => {});
  }
  return { ok: true };
}

export async function getSession() {
  const session = await authClient.getSession();
  if (session?.data?.user) {
    return session.data.user;
  }
  return null;
}

export async function getCurrentUser() {
  const data = await authApi.getMe();
  return data.user || null;
}
