import { apiClient } from "./axiosInstance";

export const authApi = {
  register: (payload) => apiClient.post("/auth/register", payload).then((r) => r.data),
  login: (payload) => apiClient.post("/auth/login", payload).then((r) => r.data),
  logout: () => apiClient.post("/auth/logout").then((r) => r.data),
  getMe: () => apiClient.get("/auth/me").then((r) => r.data),
};
