import api from "@/lib/axios";
import { storage } from "@/lib/storage";
import {
  LoginRequest,
  LoginResponse,
  Profile,
  UpdateProfileRequest,
} from "@/types/auth.type";

export const authService = {
  login: async (payload: LoginRequest): Promise<LoginResponse> => {
    const res = await api.post("/auth/login", payload);
    return res.data;
  },

  /** The account name is the e-mail address, as with Google sign-in. */
  register: async (payload: { full_name: string; email: string; password: string }): Promise<LoginResponse> => {
    const res = await api.post("/auth/register", { ...payload, username: payload.email.slice(0, 50) });
    return res.data;
  },

  googleLogin: async (idToken: string): Promise<LoginResponse> => {
    const res = await api.post("/auth/google", { idToken });
    return res.data;
  },

  logout: async () => {
    await api.post("/auth/logout");
  },

  profile: async (): Promise<Profile> => {
    const res = await api.get("/auth/profile");
    return res.data;
  },

  updateProfile: async (payload: UpdateProfileRequest): Promise<Profile> => {
    const res = await api.patch("/auth/profile", payload);
    return res.data;
  },

  forgotPassword: async (email: string) => {
    await api.post("/auth/forgot-password", { email });
  },

  resetPassword: async (token: string, newPassword: string) => {
    await api.post("/auth/reset-password", { token, newPassword });
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const res = await api.post("/auth/change-password", { currentPassword, newPassword });
    // The old token stops working together with the old password.
    storage.setToken(res.data.access_token);
  },
};
