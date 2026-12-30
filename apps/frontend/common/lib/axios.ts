import axios from "axios";
import { toast } from "sonner";

const api = axios.create({
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

let cachedUserRaw: string | null | undefined;
let cachedToken: string | null = null;

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem("user");
  if (raw === cachedUserRaw) {
    return cachedToken;
  }
  cachedUserRaw = raw;
  if (!raw) {
    cachedToken = null;
    return null;
  }
  try {
    const parsed = JSON.parse(raw) as { accessToken?: string } | null;
    cachedToken = parsed?.accessToken ?? null;
  } catch {
    localStorage.removeItem("user");
    cachedUserRaw = null;
    cachedToken = null;
  }
  return cachedToken;
}

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    if (!config.baseURL) {
      config.baseURL = window.__SUPERBATCH_CONFIG__?.API_URL;
    }

    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

let isRedirectingForAuth = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message;
    const status = error.response?.status;

    if (process.env.NODE_ENV === "development" && error.response) {
      console.warn("API ERROR:", status, error.response.data);
    }

    if (
      typeof window !== "undefined" &&
      !error.response &&
      error.code !== "ERR_CANCELED"
    ) {
      window.dispatchEvent(new CustomEvent("superbatch:server-unavailable"));
    }

    if (
      typeof window !== "undefined" &&
      status === 401 &&
      ["TOKEN_EXPIRED", "INVALID_TOKEN", "AUTHENTICATION_REQUIRED"].includes(message) &&
      !isRedirectingForAuth
    ) {
      isRedirectingForAuth = true;

      localStorage.removeItem("user");
      cachedUserRaw = null;
      cachedToken = null;

      toast.error(
        message === "TOKEN_EXPIRED"
          ? "Your session has expired. Please log in again."
          : "Your session is invalid. Please log in again."
      );

      if (window.location.pathname !== "/") {
        window.location.replace("/");
      } else {
        isRedirectingForAuth = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
