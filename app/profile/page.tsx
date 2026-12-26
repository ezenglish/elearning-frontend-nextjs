"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import ProfileSummary from "@/components/profile/ProfileSummary";
import ProfileForm from "@/components/profile/ProfileForm";
import ChangePassword from "@/components/profile/ChangePassword";
import { loginUrl } from "@/lib/login-redirect";
import { storage } from "@/lib/storage";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";

type UserRole = "student" | "teacher" | "admin";

type ProfileUser = {
  full_name?: string;
  name?: string;
  email?: string;
  user_id?: string;
  roles?: unknown[];
  role?: unknown;
};

function normalizeRole(role: unknown): string {
  return typeof role === "string" ? role.trim().toLowerCase() : "";
}

function resolveRole(user: ProfileUser | null): UserRole {
  const fromRoles = Array.isArray(user?.roles)
    ? user.roles.map((item) => normalizeRole(item)).filter(Boolean)
    : [];
  const fallbackRole = normalizeRole(user?.role);
  const allRoles = fromRoles.length ? fromRoles : fallbackRole ? [fallbackRole] : [];

  if (allRoles.includes("admin")) return "admin";
  if (allRoles.includes("teacher")) return "teacher";
  return "student";
}

export default function ProfilePage() {
  const router = useRouter();
  const auth = useAuthSnapshot();

  useEffect(() => {
    // The snapshot is still empty right after a page load, so ask storage.
    if (!storage.getToken()) router.replace(loginUrl());
  }, [auth.token, router]);

  const user = auth.user as ProfileUser | null;
  const profile = useMemo(() => {
    const resolvedName =
      user?.full_name?.trim() || user?.name?.trim() || user?.email || "Người dùng";
    const resolvedEmail = user?.email || "chua-cap-nhat@email.com";
    const resolvedRole = resolveRole(user);
    const resolvedId = user?.user_id || "EE-2026-001";
    return {
      name: resolvedName,
      email: resolvedEmail,
      role: resolvedRole,
      accountId: resolvedId,
    };
  }, [user]);

  if (!auth.token) {
    return (
      <div className="min-h-[calc(100vh-5.5rem)] bg-slate-50 pt-24">
        <div className="mx-auto w-full max-w-6xl px-4 py-16">
          <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
            <div className="h-80 animate-pulse rounded-2xl bg-slate-200 lg:col-span-2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-5.5rem)] bg-slate-50 pt-24">
      <div className="mx-auto w-full max-w-6xl px-4 py-16">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Thông tin cá nhân
          </h1>
          <p className="mt-2 text-sm text-slate-600 sm:text-base">
            Quản lý hồ sơ và cập nhật thông tin tài khoản của bạn.
          </p>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-1">
            <ProfileSummary
              name={profile.name}
              email={profile.email}
              role={profile.role}
              accountId={profile.accountId}
            />
          </div>
          <div className="space-y-6 lg:col-span-2">
            <ProfileForm email={profile.email} />
            <ChangePassword />
          </div>
        </div>
      </div>
    </div>
  );
}

