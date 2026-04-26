"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar, { SidebarItem } from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { storage } from "@/src/lib/storage";

type DashboardLayoutProps = {
  requiredRole: "student" | "teacher" | "admin";
  roleLabel: string;
  title: string;
  subtitle?: string;
  sidebarItems: SidebarItem[];
  children: ReactNode;
};

function normalizeRole(role: unknown): string {
  return typeof role === "string" ? role.trim().toLowerCase() : "";
}

export default function DashboardLayout({
  requiredRole,
  roleLabel,
  title,
  subtitle,
  sidebarItems,
  children,
}: DashboardLayoutProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const auth = useMemo(() => {
    const token = storage.getToken?.();
    const user = storage.getUser?.();
    const role = normalizeRole(user?.roles?.[0]);
    return { token, role };
  }, []);

  useEffect(() => {
    if (!auth.token) {
      router.replace("/login");
      return;
    }
    if (auth.role !== requiredRole) {
      router.replace("/");
    }
  }, [auth.role, auth.token, requiredRole, router]);

  return (
    <div className="min-h-[calc(100vh-5.5rem)] bg-slate-50">
      <div className="section-container py-6 pt-24">
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <button
            type="button"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
            onClick={() => setMobileOpen(true)}
          >
            Mở menu
          </button>
        </div>

        <div className="soft-card overflow-hidden">
          <div className="grid lg:grid-cols-[288px_1fr]">
            <div className="hidden lg:block">
              <Sidebar roleLabel={roleLabel} items={sidebarItems} />
            </div>

            <div className="p-5 sm:p-6">
              <Header title={title} subtitle={subtitle} />
              <div className="mt-6">{children}</div>
            </div>
          </div>
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-sm"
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

