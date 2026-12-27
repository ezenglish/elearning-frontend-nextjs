import axios from "axios";
import { loginUrl } from "./login-redirect";
import { storage } from "./storage";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  // The API host sleeps when idle and needs up to a minute to wake up.
  timeout: 60_000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Uploads take as long as the connection needs.
  if (config.data instanceof FormData) config.timeout = 0;
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token!);
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Do not intercept refresh or login requests to avoid infinite loops
    if (
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/auth/google") ||
      originalRequest.url?.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      const tokenBefore = storage.getToken();
      // Signed out while this request was running: do not renew the session.
      if (!tokenBefore && originalRequest.headers.Authorization) {
        return Promise.reject(error);
      }

      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(api(originalRequest));
            },
            reject: (err) => {
              reject(err);
            },
          });
        });
      }

      isRefreshing = true;

      try {
        const res = await axios.post(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        // Signed out (or in as someone else) meanwhile: drop the renewed session.
        if (storage.getToken() !== tokenBefore) {
          api.post("/auth/logout").catch(() => {});
          throw error;
        }
        const newToken = res.data.access_token as string;
        storage.setToken(newToken);
        if (res.data.user) storage.setUser(res.data.user);
        processQueue(null, newToken);
        isRefreshing = false;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Another tab may have refreshed first and used up the shared cookie.
        const latest = storage.getToken();
        if (latest && originalRequest.headers.Authorization !== `Bearer ${latest}`) {
          processQueue(null, latest);
          isRefreshing = false;
          return api(originalRequest);
        }
        processQueue(refreshError, null);
        isRefreshing = false;
        storage.clearAll();
        // The home page is public: an expired session only signs the visitor out.
        if (
          typeof window !== "undefined" &&
          window.location.pathname !== "/" &&
          !window.location.pathname.includes("/login")
        ) {
          window.location.href = loginUrl();
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;