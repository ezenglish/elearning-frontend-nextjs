export interface LoginRequest {
  email: string;
  password: string;
}

export type AuthRole = "student" | "teacher" | "admin" | (string & {});

export interface AuthUser {
  user_id?: string;
  email?: string;
  full_name?: string;
  name?: string;
  role?: AuthRole;
  roles?: unknown[];
}

export interface LoginResponse {
  access_token: string;
  user: AuthUser;
}