import { AuthUser } from "@/src/types/auth.type";

const isBrowser = typeof window !== "undefined";

export const storage = {
  getToken: () =>
    isBrowser ? localStorage.getItem("access_token") : null,

  setToken: (token: string) => {
    if (isBrowser) localStorage.setItem("access_token", token);
  },

  removeToken: () => {
    if (isBrowser) localStorage.removeItem("access_token");
  },

  setUser: (user: AuthUser) => {
    if (isBrowser) {
      localStorage.setItem("user", JSON.stringify(user));
    }
  },

  getUser: () => {
    if (!isBrowser) return null;

    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  },

  removeUser: () => {
    if (isBrowser) localStorage.removeItem("user");
  },

  clearAll: () => {
    if (isBrowser) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
    }
  },
};