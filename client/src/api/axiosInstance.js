import axios from "axios";
import { clearAuthData, getStoredToken } from "../utils/authStorage";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  else delete config.headers.Authorization;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || "";
    const isTokenFailure = /authentication token|belonging to this token/i.test(message);
    if (error.response?.status === 401 && isTokenFailure && getStoredToken()) {
      clearAuthData();
      window.dispatchEvent(new Event("recipebox:unauthorized"));
    }
    return Promise.reject(error);
  },
);

export default api;
