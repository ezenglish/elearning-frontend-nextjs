"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import { ADMIN_SIDEBAR_ITEMS, STUDENT_SIDEBAR_ITEMS, TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { loginUrl } from "@/lib/login-redirect";
import { storage } from "@/lib/storage";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";

export type UserRole = "student" | "teacher" | "admin";

export const ROLE_LABEL: Record<UserRole, string> = {
  student: "Học viên",
  teacher: "Giảng viên",
  admin: "Quản trị viên",
};

const SIDEBAR = { student: STUDENT_SIDEBAR_ITEMS, teacher: TEACHER_SIDEBAR_ITEMS, admin: ADMIN_SIDEBAR_ITEMS };

export function resolveRole(user: { roles?: unknown[]; role?: unknown } | null): UserRole {
  const roles = (user?.roles?.length ? user.roles : [user?.role]).map((role) =>
    typeof role === "string" ? role.trim().toLowerCase() : ""
  );
  return roles.includes("admin") ? "admin" : roles.includes("teacher") ? "teacher" : "student";
}

/** Account pages, shown inside the dashboard of whoever is signed in. */
export default function AccountFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const auth = useAuthSnapshot();

  useEffect(() => {
    // The snapshot is still empty right after a page load, so ask storage.
    if (!storage.getToken()) router.replace(loginUrl());
  }, [auth.token, router]);

  // The role is only known once the snapshot is filled.
  if (!auth.token) return <div className="min-h-dvh bg-slate-50" />;

  const role = resolveRole(auth.user as Parameters<typeof resolveRole>[0]);
  return (
    <DashboardLayout
      requiredRole={role}
      roleLabel={ROLE_LABEL[role]}
      title={title}
      subtitle={subtitle}
      sidebarItems={SIDEBAR[role]}
    >
      {children}
    </DashboardLayout>
  );
}
