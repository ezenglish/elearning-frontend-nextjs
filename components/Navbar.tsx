"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { storage } from "@/lib/storage";
import { logout } from "@/lib/logout";
import { canOpen } from "@/lib/permissions";
import { homeHref } from "@/constants/dashboard-nav";
import { ACCOUNT_ROUTES } from "@/constants/routes";
import type { AuthUser } from "@/types/auth.type";
import BrandLogo from "@/components/BrandLogo";
import UserDropdown from "@/components/navbar/UserDropdown";
import NotificationBell from "@/components/notifications/NotificationBell";

const navLinks = [
  { label: "Trang chủ", href: "/" },
  { label: "Khóa học và học phí", href: "/#khoa-hoc" },
  { label: "Hỏi đáp", href: "/#faq" },
  { label: "Liên hệ", href: "/#lien-he" },
];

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
  const [user, setUser] = useState<AuthUser | null>(null);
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

  const dashboardHref = homeHref(user);
  const myCoursesHref = canOpen(user, "student") ? "/dashboard/student/my-courses" : undefined;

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
      <a
        href="#noi-dung"
        className="ui-btn ui-btn-primary sr-only focus-visible:not-sr-only focus-visible:!absolute focus-visible:left-4 focus-visible:top-3 focus-visible:z-10 focus-visible:!inline-flex focus-visible:!h-12 focus-visible:!px-5"
      >
        Bỏ qua menu, tới nội dung
      </a>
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
                className="ui-btn ui-btn-outline !h-11 max-sm:!hidden"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="ui-btn ui-btn-primary !h-11 max-sm:!px-3.5 max-sm:!text-sm"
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
