import axios from "axios";
import { toast } from "sonner";

const api = axios.create({
  baseURL:
    typeof window !== "undefined"
      ? window.__SUPERBATCH_CONFIG__?.API_URL
      : undefined,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    let user = null;
    try {
      user = JSON.parse(localStorage.getItem("user") ?? "null");
    } catch {
      localStorage.removeItem("user");
    }

    if (user?.accessToken) {
      config.headers.Authorization = `Bearer ${user.accessToken}`;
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

    console.log("API ERROR:", status, error.response?.data);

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
