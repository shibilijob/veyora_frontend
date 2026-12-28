import axios from "axios";
import { sessionState } from "./sessionObserver.js";
export { observeSession } from "./sessionObserver.js";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Normalizes Axios errors into an Error instance with status and server payload.
 */
function normalizeApiError(error) {
  if (error.response) {
    const serverMessage =
      error.response.data?.message ||
      error.response.data?.error ||
      `Request failed with status ${error.response.status}`;
    const normalized = new Error(serverMessage);
    normalized.requestConfig = { generation: error.config?.generation, url: error.config?.url };
    normalized.status = error.response.status;
    normalized.data = error.response.data;
    return normalized;
  }

  if (error.request) {
    const networkError = new Error(
      "Unable to reach the Veyora server. Please check your connection."
    );
    networkError.status = 0;
    return networkError;
  }

  return error instanceof Error ? error : new Error("Unexpected request error");
}

/**
 * Factory for creating configured Axios instances with consistent credentials and error handling.
 */
export function createAxiosInstance(config = {}) {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    timeout: 15000,
    headers: {
      "Content-Type": "application/json",
    },
    ...config,
  });

  instance.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(normalizeApiError(error))
  );

  return instance;
}

/** Primary Axios instance for authenticated and storefront API requests (sends Better Auth cookies). */
export const apiClient = createAxiosInstance();

// Ignore responses from a previous identity even if the new account is signed in.
apiClient.interceptors.request.use((config) => {
  config.generation = sessionState()?.generation;
  return config;
});
apiClient.interceptors.response.use((response) => {
  if (response.config.generation !== sessionState()?.generation) {
    throw new Error("Account changed during request.");
  }
  return response;
}, (error) => {
  const state = sessionState();
  const config = error.requestConfig;
  if (state?.isAuthenticated && config?.generation === state.generation &&
      !["/auth/login", "/auth/register", "/auth/logout"].includes(config.url) &&
      (error.status === 401 || error.data?.code === "ACCOUNT_BLOCKED")) {
    state.expire();
  }
  return Promise.reject(error);
});

export default apiClient;
