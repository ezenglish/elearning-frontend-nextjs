export const storage = {
    getToken: () => localStorage.getItem("access_token"),
    setToken: (token: string) => localStorage.setItem("access_token", token),
    removeToken: () => localStorage.removeItem("access_token"),
    setUser: (user: any) => localStorage.setItem("user", JSON.stringify(user)),
    getUser: () => { const raw = localStorage.getItem("user"); return raw ? JSON.parse(raw) : null; },
    clearAll: () => { localStorage.removeItem("access_token"); localStorage.removeItem("user"); },
};