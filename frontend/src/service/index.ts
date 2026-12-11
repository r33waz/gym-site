import { updateSystemSignal } from "@/utils/session";
import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";

const baseUrl = `${import.meta.env.VITE_API_BASE_URL}/api/v1`;

export const apiInstance: AxiosInstance = axios.create({
  // Base URL for all API requests
  baseURL: baseUrl,

  // Global timeout: 1 minute (60 seconds)
  timeout: 60_000,

  // Send HTTP-only authentication cookies
  withCredentials: true,

  // Default headers for all requests
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// ====================== REQUEST INTERCEPTOR ======================

apiInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Retrieve language preference
    const lang = localStorage.getItem("lang") || "en";

    // Attach language header
    config.headers.set("Accept-Language", lang);

    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ====================== RESPONSE INTERCEPTOR ======================

let refreshTokenPromise: Promise<unknown> | null = null;

type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  skipAuthRefresh?: boolean;
};

apiInstance.interceptors.response.use(
  (response: AxiosResponse) => response,

  async (error: AxiosError) => {
    const status = error.response?.status;
    const original = error.config as RetryConfig | undefined;

    // ...your timeout / network / backend message code stays the same...

    if (status === 401) {
      // Public call, or already retried once: session is over
      if (!original || original.skipAuthRefresh || original._retry) {
        updateSystemSignal(false);
        return Promise.reject(error);
      }

      original._retry = true;

      try {
        // Many failed requests share ONE refresh call
        refreshTokenPromise ??= apiInstance
          .get("/auth/refresh-token", { skipAuthRefresh: true })
          .finally(() => {
            refreshTokenPromise = null;
          });

        await refreshTokenPromise; // wait for new cookies
        return apiInstance(original); // retry the original request
      } catch (refreshError) {
        updateSystemSignal(false); // refresh failed, session is over
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
