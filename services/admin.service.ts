import api from "@/lib/axios";

export interface AdminStats {
  users: number;
  newUsers: number;
  students: number;
  teachers: number;
  courses: number;
  lessons: number;
  classes: number;
}

export interface AdminUser {
  user_id: string;
  email: string;
  full_name: string | null;
  is_active: boolean | null;
  created_at: string | null;
  user_roles: { roles: { role_name: string } | null }[];
}

export const adminService = {
  getStats: async (): Promise<AdminStats> => (await api.get("/users/stats")).data,
  getUsers: async (): Promise<AdminUser[]> => (await api.get("/users")).data,
};
