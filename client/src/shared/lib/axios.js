import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "") || "/api",
  withCredentials: true,
  timeout: 15000,
});
let refresh;
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (
      error.response?.status !== 401 ||
      !config ||
      config.retried ||
      (config.url.startsWith("/auth/") && config.url !== "/auth/me")
    )
      throw error;
    config.retried = true;
    try {
      refresh ??= api.post("/auth/refresh-token").finally(() => {
        refresh = null;
      });
      await refresh;
    } catch (failure) {
      if (failure.response?.status === 401)
        window.dispatchEvent(new Event("session-expired"));
      throw failure;
    }
    return api(config);
  },
);
export default api;
