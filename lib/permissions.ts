import type { AuthUser } from "@/types/auth.type";

/** Keys of `PERMISSIONS` in the backend (src/auth/permissions.ts). */
export type Permission =
  | "classes.manage"
  | "courses.manage"
  | "exams.manage"
  | "flashcards.manage"
  | "users.manage"
  | "notifications.send"
  | "reports.manage";

export type Area = "student" | "teacher" | "admin";

const AREA_PERMISSIONS: Record<Area, Permission[]> = {
  student: [],
  teacher: ["classes.manage", "courses.manage", "exams.manage", "flashcards.manage"],
  admin: ["users.manage", "notifications.send", "reports.manage"],
};

const ROLE_LABELS: Record<string, string> = {
  admin: "Quản trị viên",
  teacher: "Giảng viên",
  student: "Học viên",
};

/** Built-in roles have a Vietnamese label; the centre names its own ones. */
export const roleLabel = (name: string) => ROLE_LABELS[name] ?? name;

export const roleNames = (user: AuthUser | null): string[] =>
  (user?.roles?.length ? user.roles : [user?.role]).filter(
    (role): role is string => typeof role === "string" && role !== ""
  );

const hasRole = (user: AuthUser | null, role: string) => roleNames(user).includes(role);

/** Decides what to show. The API checks every request again. */
export function can(user: AuthUser | null, permission: Permission): boolean {
  if (hasRole(user, "admin")) return true;
  if (user?.permissions) return user.permissions.includes(permission);
  // Signed in before the session listed permissions.
  return hasRole(user, "teacher") && AREA_PERMISSIONS.teacher.includes(permission);
}

/** Dashboards the user may enter: by role, or by a permission that belongs there. */
export function canOpen(user: AuthUser | null, area: Area): boolean {
  if (hasRole(user, area)) return true;
  // An admin may do everything, but the teacher screens only list one's own classes.
  return !hasRole(user, "admin") && AREA_PERMISSIONS[area].some((permission) => can(user, permission));
}

/** The user's main dashboard, or null for an account without any. */
export const mainArea = (user: AuthUser | null): Area | null =>
  (["admin", "teacher", "student"] as const).find((area) => canOpen(user, area)) ?? null;
