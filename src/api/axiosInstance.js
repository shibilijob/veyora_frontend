import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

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

/** Dedicated Axios instance for public catalog endpoints (categories, products). */
export const catalogClient = createAxiosInstance();

export default apiClient;
