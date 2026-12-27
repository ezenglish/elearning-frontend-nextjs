"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { storage } from "@/lib/storage";
import { logout } from "@/lib/logout";
import { ACCOUNT_ROUTES } from "@/constants/routes";
import BrandLogo from "@/components/BrandLogo";
import UserDropdown from "@/components/navbar/UserDropdown";
import NotificationBell from "@/components/notifications/NotificationBell";

const navLinks = [
  { label: "Trang chủ", href: "/" },
  { label: "Khóa học và học phí", href: "/#khoa-hoc" },
  { label: "Hỏi đáp", href: "/#faq" },
  { label: "Liên hệ", href: "/#lien-he" },
];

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

function displayName(user: unknown): string {
  if (!user || typeof user !== "object") return "";
  const u = user as { full_name?: unknown; name?: unknown; email?: unknown };
  const fullName = typeof u.full_name === "string" ? u.full_name : "";
  const name = typeof u.name === "string" ? u.name : "";
  const email = typeof u.email === "string" ? u.email : "";
  return fullName || name || email;
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<unknown>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    const sync = () => {
      setToken(storage.getToken());
      setUser(storage.getUser());
    };
    sync();
    window.addEventListener("authchange", sync);
    return () => window.removeEventListener("authchange", sync);
  }, []);

  const isAuthed = Boolean(token);
  const userLabel = displayName(user);
  const roles = extractRoles(user);

  // Ẩn Global Navbar khi đang ở trang dashboard hoặc teacher
  const isDashboardRoute =
    pathname?.startsWith("/dashboard") || pathname?.startsWith("/teacher");

  // Kiểm tra nếu đang ở trang làm bài kiểm tra (mock/practice/review) - sẽ có header riêng
  const isOnPracticeTest = pathname?.includes("/mock/") || pathname?.includes("/practice/") || pathname?.includes("/review/");
  // The homework room has its own fixed header (timer, submit) that this bar would cover.
  const isHomework = pathname?.startsWith("/homework/");
  // Account pages draw the dashboard frame, sign-in pages only the logo.
  const isAccount = ACCOUNT_ROUTES.includes(pathname ?? "");
  const shouldHideNavbar = isOnPracticeTest || isDashboardRoute || isHomework || isAccount;

  const dashboardHref = useMemo(() => {
    if (roles.includes("admin")) return "/dashboard/admin";
    if (roles.includes("teacher")) return "/dashboard/teacher";
    if (roles.includes("student")) return "/dashboard/student";
    return "/";
  }, [roles]);

  const myCoursesHref = roles.includes("student")
    ? "/dashboard/student/my-courses"
    : undefined;

  const onLogout = () => {
    logout();
    router.replace("/login");
  };

  // Không render Navbar nếu đang ở trang làm bài kiểm tra
  if (shouldHideNavbar) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <nav className="section-container flex h-18 items-center justify-between">
        <Link href="/" className="shrink-0 rounded-lg">
          <BrandLogo className="h-14" />
        </Link>

        <div className="hidden items-center gap-6 font-semibold text-slate-900 lg:flex">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="py-2 hover:text-primary-hover">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {!isAuthed ? (
            <>
              <Link
                href="/login"
                className="ui-btn ui-btn-outline max-sm:!hidden"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="ui-btn ui-btn-primary max-sm:!h-10 max-sm:!px-3.5 max-sm:!text-sm"
              >
                Đăng ký
              </Link>
            </>
          ) : (
            <>
              {/* Notification Center bell */}
              <NotificationBell />

              {/* UserDropdown — single source of truth cho user actions */}
              <UserDropdown
                userName={userLabel || "Tài khoản"}
                dashboardHref={dashboardHref}
                onLogout={onLogout}
                myCoursesHref={myCoursesHref}
              />
            </>
          )}

          <button
            type="button"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>

      {menuOpen ? (
        <div id="mobile-nav" className="border-t border-border bg-white pb-4 lg:hidden">
          <div className="section-container flex flex-col pt-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center font-medium text-slate-800"
              >
                {link.label}
              </Link>
            ))}
            {!isAuthed ? (
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="ui-btn ui-btn-outline mt-2 sm:!hidden"
              >
                Đăng nhập
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}
