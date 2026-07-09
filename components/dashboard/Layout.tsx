"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar, { SidebarItem } from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/Header";
import { useAuthSnapshot } from "@/src/lib/useAuthSnapshot";

type DashboardLayoutProps = {
  requiredRole: "student" | "teacher" | "admin";
  roleLabel: string;
  title: string;
  subtitle?: string;
  sidebarItems: SidebarItem[];
  children: ReactNode;
  /** focus: full-width content without sidebar — for management/detail pages */
  layout?: "default" | "focus";
};

function normalizeRole(role: unknown): string {
  return typeof role === "string" ? role.trim().toLowerCase() : "";
}

function extractRoles(user: unknown): string[] {
  if (!user || typeof user !== "object") return [];
  const u = user as { roles?: unknown[]; role?: unknown };
  const fromRoles = Array.isArray(u.roles)
    ? u.roles.map((r) => normalizeRole(r)).filter(Boolean)
    : [];
  const fallback = normalizeRole(u.role);
  return fromRoles.length ? fromRoles : fallback ? [fallback] : [];
}

export default function DashboardLayout({
  requiredRole,
  roleLabel,
  title,
  subtitle,
  sidebarItems,
  children,
  layout = "default",
}: DashboardLayoutProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const auth = useAuthSnapshot();
  const roles = useMemo(() => extractRoles(auth.user), [auth.user]);
  const isFocusLayout = layout === "focus";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!auth.token) {
      router.replace("/login");
      return;
    }
    if (!roles.includes(requiredRole)) {
      router.replace("/");
    }
  }, [mounted, auth.token, roles, requiredRole, router]);

  return (
    <div className="min-h-[calc(100vh-5.5rem)] bg-gradient-to-br from-slate-50 via-blue-50/20 to-slate-50">
      <div
        className={`section-container py-6 pt-24 ${
          isFocusLayout ? "max-w-[1600px]" : ""
        }`}
      >
        {/* Mobile menu trigger — default layout only */}
        {!isFocusLayout ? (
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-400 hover:text-blue-700"
              onClick={() => setMobileOpen(true)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
              Menu
            </button>
          </div>
        ) : null}

        <div
          className={`overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_-12px_rgba(15,23,42,0.15)] ${isFocusLayout ? "" : ""}`}
        >
          <div className={isFocusLayout ? "" : "grid lg:grid-cols-[288px_1fr]"}>
            {/* Sidebar — default layout only */}
            {!isFocusLayout ? (
              <div className="hidden lg:block">
                <Sidebar roleLabel={roleLabel} items={sidebarItems} />
              </div>
            ) : null}

            {/* Main content area */}
            <div className="dashboard-content bg-slate-50/40 p-5 sm:p-6">
              <DashboardHeader title={title} subtitle={subtitle} />
              <div className="dashboard-content animate-fade-in">
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {!isFocusLayout && mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-72 shadow-2xl">
            <Sidebar
              roleLabel={roleLabel}
              items={sidebarItems}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
