export function validateEnvironment(env) {
  if (env.NODE_ENV !== "production") return;
  const local = env.VEYORA_LOCAL_TEST === "1" && !env.VERCEL;
  for (const key of ["SITE_URL", "NEXT_PUBLIC_AUTH_URL", "NEXT_PUBLIC_API_URL", "CATALOG_API_URL"]) {
    const value = env[key];
    if (key === "CATALOG_API_URL" && !value) continue;
    let url;
    try { url = new URL(value); } catch { throw new Error("Missing or invalid " + key); }
    const loopback = ["localhost", "127.0.0.1", "[::1]", "0.0.0.0"].includes(url.hostname);
    const path = key.endsWith("API_URL") ? "/api" : "";
    if (url.username || url.password || url.search || url.hash ||
        url.pathname.replace(/\/+$/, "") !== path ||
        (local ? !loopback || url.protocol !== "http:" : loopback || url.protocol !== "https:")) {
      throw new Error("Invalid production URL for " + key);
    }
  }
  if (new URL(env.NEXT_PUBLIC_API_URL).origin !== new URL(env.NEXT_PUBLIC_AUTH_URL).origin) {
    throw new Error("API and Better Auth must share the Express origin");
  }
  for (const key of Object.keys(env)) {
    if (/^NEXT_PUBLIC_.*(SECRET|PASSWORD|PRIVATE_KEY|MONGO(DB)?_URI|DATABASE_URL|CLOUDINARY_(URL|API_KEY)|ACCESS_TOKEN|SESSION_TOKEN)/i.test(key)) {
      throw new Error("Server credentials cannot be public: " + key);
    }
  }
}
