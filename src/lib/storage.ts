import { AuthUser } from "@/src/types/auth.type";

const isBrowser = typeof window !== "undefined";

function emitAuthChange() {
  if (!isBrowser) return;
  window.dispatchEvent(new Event("authchange"));
}

export const storage = {
  getToken: () =>
    isBrowser ? localStorage.getItem("access_token") : null,

  setToken: (token: string) => {
    if (isBrowser) {
      localStorage.setItem("access_token", token);
      emitAuthChange();
    }
  },

  removeToken: () => {
    if (isBrowser) {
      localStorage.removeItem("access_token");
      emitAuthChange();
    }
  },

  setUser: (user: AuthUser) => {
    if (isBrowser) {
      localStorage.setItem("user", JSON.stringify(user));
      emitAuthChange();
    }
  },

  getUser: () => {
    if (!isBrowser) return null;

    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  },

  removeUser: () => {
    if (isBrowser) {
      localStorage.removeItem("user");
      emitAuthChange();
    }
  },

  clearAll: () => {
    if (isBrowser) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      emitAuthChange();
    }
  },
};