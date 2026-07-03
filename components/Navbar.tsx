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
import { useRouter } from "next/navigation";
import { storage } from "@/src/lib/storage";
import UserDropdown from "@/components/navbar/UserDropdown";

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
    storage.clearAll?.();
    router.replace("/login");
  };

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
            <span className="block text-base font-extrabold tracking-tight text-blue-600 sm:text-lg">
              EASY ENGLISH
            </span>

            <span className="hidden text-xs font-medium text-cyan-400 sm:block">
              Mở khóa tiềm năng của bạn
            </span>
          </div>
        </Link>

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

        <div className="flex items-center gap-3">
          {!isAuthed ? (
            <>
              <Link
                href="/login"
                className="hidden rounded-xl px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 sm:block"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
              >
                Đăng ký
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                className="hidden rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700 sm:inline-flex"
                aria-label="Thông báo"
              >
                🔔
              </button>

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

              <button
                type="button"
                onClick={onLogout}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
              >
                Đăng xuất
              </button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}