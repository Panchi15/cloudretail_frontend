import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  console.error("VITE_API_BASE_URL is not defined. Check your .env file.");
}

/**
 * Central axios instance for CloudRetail
 */
const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

/**
 * REQUEST INTERCEPTOR
 * - Attaches JWT token (if available) to Authorization header
 */
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("cloudretail_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

/**
 * RESPONSE INTERCEPTOR
 * - Handles 401 Unauthorized globally
 */
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stored auth
      localStorage.removeItem("cloudretail_token");
      localStorage.removeItem("cloudretail_user");

      // Redirect to login (avoid infinite loop)
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default axiosClient;
