import { createAuthClient } from "better-auth/react";

const AUTH_BASE_URL =
  import.meta.env.VITE_AUTH_URL || "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  fetchOptions: {
    credentials: "include",
  },
});

export default authClient;
