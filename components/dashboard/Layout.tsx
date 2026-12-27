"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar, { SidebarItem } from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/Header";
import StudentTabBar from "@/components/dashboard/StudentTabBar";
import { loginUrl } from "@/lib/login-redirect";
import { storage } from "@/lib/storage";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";

type DashboardLayoutProps = {
  requiredRole: "student" | "teacher" | "admin";
  roleLabel: string;
  title: string;
  subtitle?: string;
  back?: { label: string; href: string } | { label: string; onClick: () => void };
  actions?: ReactNode;
  sidebarItems: SidebarItem[];
  children: ReactNode;
  /** focus: no sidebar. bare: only the access check, the page draws its own frame. */
  layout?: "default" | "focus" | "bare";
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
  back,
  actions,
  sidebarItems,
  children,
  layout = "default",
}: DashboardLayoutProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const auth = useAuthSnapshot();
  const isFocusLayout = layout === "focus";

  useEffect(() => {
    // Read storage directly: right after a page load the snapshot is still the
    // empty server one, which would send signed-in users to the login page.
    if (!storage.getToken()) {
      router.replace(loginUrl());
      return;
    }
    if (!extractRoles(storage.getUser()).includes(requiredRole)) {
      router.replace("/");
    }
  }, [auth, requiredRole, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  if (layout === "bare") return <>{children}</>;

  return (
    <div className="flex min-h-screen w-full min-w-0 bg-[var(--background)]">
      {/* Sidebar — in-flow 248px column on desktop, sticky within dashboard region */}
      {!isFocusLayout ? (
        <div className="hidden lg:block lg:w-62 lg:shrink-0">
          <div className="sticky top-0 h-screen overflow-y-auto">
            <Sidebar items={sidebarItems} />
          </div>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="min-w-0 flex-1 p-4 sm:p-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-[1440px]">
            <DashboardHeader
              title={title}
              subtitle={subtitle}
              roleLabel={roleLabel}
              back={back}
              actions={actions}
              onOpenMobileMenu={!isFocusLayout ? () => setMobileOpen(true) : undefined}
              dashboardHref={`/dashboard/${requiredRole}`}
            />
            {children}
          </div>
        </div>
        {requiredRole === "student" ? (
          <>
            <div className="h-20 lg:hidden" aria-hidden="true" />
            <StudentTabBar />
          </>
        ) : null}
      </div>

      {/* Mobile sidebar overlay */}
      {!isFocusLayout && mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
          className="fixed inset-0 z-50 lg:hidden"
        >
          <div
            className="absolute inset-0 bg-slate-900/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl bg-white">
            <Sidebar
              items={sidebarItems}
              isMobileDrawer
              onClose={() => setMobileOpen(false)}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

