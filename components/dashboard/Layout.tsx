"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Sidebar, { SidebarItem } from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/Header";
import StudentTabBar from "@/components/dashboard/StudentTabBar";
import { canSee, homeHref } from "@/constants/dashboard-nav";
import { loginUrl } from "@/lib/login-redirect";
import { canOpen, roleLabel as labelOf, roleNames, type Area } from "@/lib/permissions";
import { storage } from "@/lib/storage";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import type { AuthUser } from "@/types/auth.type";

type DashboardLayoutProps = {
  /** The dashboard this page belongs to. */
  requiredRole: Area;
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

/** A page needs the permission of the menu item it belongs to. */
function canOpenPage(user: AuthUser | null, items: SidebarItem[], pathname: string) {
  const item = items.find(({ href, exact }) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)
  );
  return !item || canSee(user, item);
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
  const pathname = usePathname() ?? "";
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
    const user = storage.getUser();
    if (!canOpen(user, requiredRole)) router.replace("/");
    else if (!canOpenPage(user, sidebarItems, pathname)) router.replace(homeHref(user, requiredRole));
  }, [auth, pathname, requiredRole, router, sidebarItems]);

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

  if (auth.token && !canOpenPage(auth.user, sidebarItems, pathname)) {
    return <div className="min-h-dvh bg-[var(--background)]" />;
  }
  const visibleItems = sidebarItems.filter((item) => canSee(auth.user, item));
  const names = roleNames(auth.user);
  const shownRole = names.includes(requiredRole) ? roleLabel : names.map(labelOf).join(", ");

  if (layout === "bare") return <>{children}</>;

  return (
    <div className="flex min-h-screen w-full min-w-0 bg-[var(--background)]">
      {/* Sidebar — in-flow 248px column on desktop, sticky within dashboard region */}
      {!isFocusLayout ? (
        <div className="hidden lg:block lg:w-62 lg:shrink-0">
          <div className="sticky top-0 h-screen overflow-y-auto">
            <Sidebar items={visibleItems} />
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
              roleLabel={shownRole}
              back={back}
              actions={actions}
              onOpenMobileMenu={!isFocusLayout ? () => setMobileOpen(true) : undefined}
              dashboardHref={homeHref(auth.user, requiredRole)}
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
              items={visibleItems}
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

