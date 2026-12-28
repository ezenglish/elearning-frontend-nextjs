import api from "@/lib/axios";
import type { Permission } from "@/lib/permissions";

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
  phone: string | null;
  country: string | null;
  bio: string | null;
  is_active: boolean | null;
  created_at: string | null;
  /** Set on a deleted account; its data is kept. */
  deleted_at: string | null;
  user_roles: { roles: { role_id: string; role_name: string } | null }[];
  /** Classes in progress that this person teaches. */
  _count: { classes: number };
}

export interface PermissionInfo {
  key: Permission;
  group: "teaching" | "admin";
  label: string;
  description: string;
}

export interface AdminRole {
  role_id: string;
  role_name: string;
  built_in: boolean;
  permissions: Permission[];
  user_count: number;
}

export interface RoleList {
  permissions: PermissionInfo[];
  roles: AdminRole[];
}

export type UserChanges = Partial<{
  email: string;
  full_name: string;
  phone: string;
  country: string;
  bio: string;
  is_active: boolean;
  role_ids: string[];
}>;

type RoleChanges = { role_name: string; permissions: Permission[] };

export const adminService = {
  getStats: async (): Promise<AdminStats> => (await api.get("/users/stats")).data,

  getUsers: async (): Promise<AdminUser[]> => (await api.get("/users")).data,
  createUser: async (payload: UserChanges & { password: string }): Promise<AdminUser> =>
    (await api.post("/users", payload)).data,
  updateUser: async (id: string, changes: UserChanges): Promise<AdminUser> =>
    (await api.patch(`/users/${id}`, changes)).data,
  resetPassword: async (id: string, password: string) => {
    await api.post(`/users/${id}/reset-password`, { password });
  },
  deleteUser: async (id: string): Promise<AdminUser> => (await api.delete(`/users/${id}`)).data,
  restoreUser: async (id: string): Promise<AdminUser> => (await api.post(`/users/${id}/restore`)).data,

  getRoles: async (): Promise<RoleList> => (await api.get("/roles")).data,
  createRole: async (payload: RoleChanges) => {
    await api.post("/roles", payload);
  },
  updateRole: async (id: string, payload: RoleChanges) => {
    await api.put(`/roles/${id}`, payload);
  },
  deleteRole: async (id: string) => {
    await api.delete(`/roles/${id}`);
  },
};
