export interface LoginRequest {
  email: string;
  password: string;
  remember?: boolean;
}

export type AuthRole = "student" | "teacher" | "admin" | (string & {});

export interface AuthUser {
  user_id?: string;
  email?: string;
  full_name?: string;
  name?: string;
  role?: AuthRole;
  roles?: unknown[];
  permissions?: string[];
}

export interface LoginResponse {
  access_token: string;
  user: AuthUser;
}

export interface Profile extends AuthUser {
  phone: string | null;
  country: string | null;
  bio: string | null;
  has_password: boolean;
}

export interface UpdateProfileRequest {
  full_name: string;
  phone: string;
  country: string;
  bio: string;
}
