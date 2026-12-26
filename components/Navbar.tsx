"use client";

const navLinks = [
  { label: "Trang chủ", href: "/" },
  { label: "Khóa học", href: "/#khoa-hoc" },
  { label: "Đánh giá", href: "/#danh-gia" },
  { label: "Liên hệ", href: "/#lien-he" },
];
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { storage } from "@/lib/storage";
import { logout } from "@/lib/logout";
import UserDropdown from "@/components/navbar/UserDropdown";
import NotificationBell from "@/components/notifications/NotificationBell";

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
  const shouldHideNavbar = isOnPracticeTest || isDashboardRoute;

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
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <nav className="section-container flex h-18 items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/1.jpg"
            alt="Logo Easy English"
            width={46}
            height={46}
            className="rounded-xl object-cover w-10 h-auto"
            priority
          />

          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-[#2B6BF3] sm:text-lg">
              EASY ENGLISH
            </span>

            <span className="hidden text-xs font-medium text-[#6B7280] sm:block">
              Mở khóa tiềm năng của bạn
            </span>
          </div>
        </Link>

        {/* Chỉ hiển thị navlinks landing khi KHÔNG ở dashboard */}
        {!isDashboardRoute && (
          <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition hover:text-blue-600"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}

        {/* Khi ở dashboard và đã đăng nhập: hiển thị breadcrumb nhỏ */}
        {isDashboardRoute && isAuthed && (
          <div className="hidden items-center gap-2 text-xs text-slate-400 lg:flex">
            <span>Dashboard</span>
            <span>›</span>
            <span className="text-slate-600 font-medium">
              {roles.includes("teacher")
                ? "Giảng viên"
                : roles.includes("student")
                  ? "Học viên"
                  : "Admin"}
            </span>
          </div>
        )}

        <div className="flex items-center gap-3">
          {!isAuthed ? (
            <>
              <Link
                href="/login"
                className="hidden rounded-xl px-4 py-2 text-sm font-medium text-[#1F2937] transition hover:bg-[#F0FBF6] hover:text-[#2B6BF3] sm:block"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#2B6BF3] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#2B6BF3]/20 transition hover:bg-[#1F5AE0]"
              >
                Đăng ký
              </Link>
            </>
          ) : (
            <>
              {/* Notification Center bell */}
              <NotificationBell />

              {/* UserDropdown — single source of truth cho user actions */}
              <div className="hidden sm:block">
                <UserDropdown
                  userName={userLabel || "Tài khoản"}
                  dashboardHref={dashboardHref}
                  onLogout={onLogout}
                  myCoursesHref={myCoursesHref}
                />
              </div>

              <div className="sm:hidden">
                <UserDropdown
                  userName={userLabel || "Tài khoản"}
                  dashboardHref={dashboardHref}
                  onLogout={onLogout}
                  myCoursesHref={myCoursesHref}
                />
              </div>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}