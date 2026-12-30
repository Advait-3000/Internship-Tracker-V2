import api from "@/shared/lib/axios";
export const loginApi = async (body) =>
  (await api.post("/auth/login", body)).data.data;
export const registerApi = async (body) =>
  (await api.post("/auth/register", body)).data.data;
export const getCurrentUserApi = async () =>
  (await api.get("/auth/me")).data.data;
export const logoutApi = () => api.post("/auth/logout");
export const getOptions = async () =>
  (await api.get("/auth/options")).data.data;
