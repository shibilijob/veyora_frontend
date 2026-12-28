import { sessionState } from "./sessionObserver.js";

// Keep the authenticated transport and its interceptors off anonymous pages
// until a customer actually needs it. Never send a queued write as a new user.
export async function accountRequest(method, url, data, config) {
  const generation = sessionState()?.generation;
  const { apiClient } = await import("./axiosInstance.js");
  if (generation !== sessionState()?.generation) throw new Error("Account changed during request.");
  const result = await apiClient.request({ ...config, method, url, data });
  return result.data;
}
