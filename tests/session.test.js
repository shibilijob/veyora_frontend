import assert from "node:assert/strict";
import test from "node:test";
import { createAuthStore } from "../src/store/useAuthStore.js";
import { accountRequest } from "../src/api/accountRequest.js";
import { apiClient, observeSession } from "../src/api/axiosInstance.js";
import { validateEnvironment } from "../src/lib/validateEnvironment.js";

const user = { id: "customer" };

test("temporary session failures preserve identity, confirmed expiry clears it", async () => {
  const api = { getSession: async () => user };
  const auth = createAuthStore(api);
  await auth.getState().checkSession();
  api.getSession = async () => { throw new Error("offline"); };
  await auth.getState().checkSession();
  assert.equal(auth.getState().user, user);
  assert.ok(auth.getState().error);
  api.getSession = async () => null;
  await auth.getState().checkSession();
  assert.equal(auth.getState().isAuthenticated, false);
});

test("a network failure past the last verified session expiry clears private state", async () => {
  const api = { getSession: async () => ({ ...user, sessionExpiresAt: new Date(0).toISOString() }) };
  const auth = createAuthStore(api);
  await auth.getState().checkSession();
  api.getSession = async () => { throw new Error("offline"); };
  await auth.getState().checkSession();
  assert.equal(auth.getState().user, null);
  assert.equal(auth.getState().source, "expiry");
});

test("failed logout stays visible and can be retried", async () => {
  const api = { getSession: async () => user, signOut: async () => { throw new Error("failed"); } };
  const auth = createAuthStore(api);
  await auth.getState().checkSession();
  assert.equal(await auth.getState().logout(), false);
  assert.equal(auth.getState().user, user);
  assert.match(auth.getState().error, /retry/);
  api.signOut = async () => ({ ok: true });
  assert.equal(await auth.getState().logout(), true);
  assert.equal(auth.getState().user, null);
});

test("expired API requests clear auth, old sessions cannot overwrite newer identity", async () => {
  const auth = createAuthStore({ getSession: async () => user });
  const stop = observeSession(auth);
  try {
    await auth.getState().checkSession();
    const fail = async (config) => { throw Object.assign(new Error("expired"), {
      config, response: { status: 401, data: {} },
    }); };
    await assert.rejects(apiClient.get("/cart", { adapter: fail }));
    assert.equal(auth.getState().user, null);
    await auth.getState().checkSession();
    await assert.rejects(apiClient.get("/cart", { adapter: async (config) => {
      auth.getState().expire();
      await auth.getState().checkSession();
      return fail(config);
    } }));
    assert.equal(auth.getState().user, user);
  } finally { stop(); }
});

test("production rejects local, missing, inconsistent and secret-bearing public configuration", () => {
  const env = { NODE_ENV: "production", NEXT_PUBLIC_API_URL: "https://api.example.com/api",
    NEXT_PUBLIC_AUTH_URL: "https://api.example.com", SITE_URL: "https://shop.example.com" };
  validateEnvironment(env);
  for (const override of [{ SITE_URL: "" }, { SITE_URL: "http://localhost:5173" },
    { NEXT_PUBLIC_API_URL: "https://other.example.com/api" }, { NEXT_PUBLIC_MONGODB_URI: "invalid" },
    { NEXT_PUBLIC_DATABASE_URL: "invalid" }, { NEXT_PUBLIC_ACCESS_TOKEN: "invalid" },
    { NEXT_PUBLIC_CLOUDINARY_API_KEY: "invalid" }, { NEXT_PUBLIC_BETTER_AUTH_SECRET: "invalid" }]) {
    assert.throws(() => validateEnvironment({ ...env, ...override }));
  }
});

test("a queued authenticated write cannot switch accounts while its transport loads", async () => {
  const auth = createAuthStore({ getSession: async () => user });
  const stop = observeSession(auth);
  try {
    await auth.getState().checkSession();
    let sent = false;
    const request = accountRequest("post", "/cart/add", {}, {
      adapter: async (config) => { sent = true; return { config, data: {} }; },
    });
    auth.getState().expire();
    await assert.rejects(request, /Account changed/);
    assert.equal(sent, false);
  } finally { stop(); }
});
