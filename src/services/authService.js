import { authApi } from "../api/authApi.js";
import { authClient } from "../api/authClient.js";

async function verifiedUser(expected) {
  const user = await getSession();
  if (!user?.id || user.id !== expected?.id) {
    throw new Error("Unable to confirm your session. Please allow cookies and sign in again.");
  }
  return user;
}

export async function signIn({ email, password }) {
  const data = await authApi.login({ email, password });
  return {
    ok: true,
    user: await verifiedUser(data.user),
    message: data.message || "Login successful",
  };
}

export async function register({ name, email, password, phone }) {
  const data = await authApi.register({ name, email, password, phone });
  return {
    ok: true,
    user: await verifiedUser(data.user),
    message: data.message || "User registered successfully",
  };
}

export async function signOut() {
  await authApi.logout();
  if (await getSession()) throw new Error("The session is still active. Please retry sign out.");
  return { ok: true };
}

export async function getSession() {
  const { data, error } = await authClient.getSession();
  if (error && error.status !== 401) throw new Error("Unable to verify your session.");
  if (!data?.user || data.user.isBlocked) return null;
  return { ...data.user, sessionExpiresAt: data.session?.expiresAt };
}

export async function getCurrentUser() {
  const data = await authApi.getMe();
  return data.user || null;
}
