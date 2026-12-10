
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

apiInstance.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },

  (error: AxiosError) => {
    const status = error.response?.status;

    // Handle timeout errors
    if (
      error.code === "ECONNABORTED" ||
      error.code === "ETIMEDOUT"
    ) {
      error.message = "Request timed out. Please try again.";
    }

    // Handle network errors
    else if (!error.response) {
      error.message =
        "Unable to connect to the server. Please check your internet connection.";
    }

    // Extract backend error message
    const responseData = error.response?.data as
      | {
          message?: string | string[];
        }
      | undefined;

    const backendMessage = responseData?.message;

    if (Array.isArray(backendMessage)) {
      error.message = backendMessage.join(", ");
    } else if (backendMessage) {
      error.message = backendMessage;
    }

    // Authentication failure
    if (status === 401) {
      // Refresh-token handling will be implemented here.
      updateSystemSignal(false);
    }

    // Authorization failure
    if (status === 403) {
      // User is authenticated but lacks permission.
      // Let the UI handle this response.
    }

    return Promise.reject(error);
  },
);
