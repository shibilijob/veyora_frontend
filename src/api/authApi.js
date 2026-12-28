import { accountRequest } from "./accountRequest.js";

export const authApi = {
  register: (payload) => accountRequest("post", "/auth/register", payload),
  login: (payload) => accountRequest("post", "/auth/login", payload),
  logout: () => accountRequest("post", "/auth/logout"),
  getMe: () => accountRequest("get", "/auth/me"),
};
