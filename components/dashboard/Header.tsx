"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, Menu, Settings, User } from "lucide-react";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import { storage } from "@/lib/storage";
import NotificationBell from "@/components/notifications/NotificationBell";

function getDisplayName(user: unknown): string {
  if (!user || typeof user !== "object") return "";
  const u = user as { full_name?: unknown; name?: unknown; email?: unknown };
  const fullName = typeof u.full_name === "string" ? u.full_name : "";
  const name = typeof u.name === "string" ? u.name : "";
  const email = typeof u.email === "string" ? u.email : "";
  return fullName || name || email;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Chào buổi sáng";
  if (h < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function formatDateTime(date: Date): { date: string; time: string } {
  const days = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  const d = days[date.getDay()];
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return {
    date: `${d}, ${dd}/${mm}/${yyyy}`,
    time: `${hh}:${min}`,
  };
}

type DashboardHeaderProps = {
  title: string;
  subtitle?: string;
  onOpenMobileMenu?: () => void;
  /** Retain compact account menu only when Sidebar is absent (focus layout) */
  showAccountMenu?: boolean;
};

export default function DashboardHeader({
  title,
  subtitle,
  onOpenMobileMenu,
  showAccountMenu = false,
}: DashboardHeaderProps) {
  const router = useRouter();
  const auth = useAuthSnapshot();
  const [now, setNow] = useState(() => new Date());
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const displayName = getDisplayName(auth.user);
  const initials = getInitials(displayName || "U");
  const greeting = getGreeting();
  const { date, time } = formatDateTime(now);

  const onLogout = () => {
    setDropdownOpen(false);
    storage.clearAll?.();
    router.replace("/login");
  };

  return (
    <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-4 shadow-[var(--shadow-sm)] sm:px-6">
      {/* Left: mobile menu trigger + greeting + title */}
      <div className="flex min-w-0 items-start gap-3">
        {onOpenMobileMenu ? (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Mở menu điều hướng"
            className="focus-ring mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-heading)] transition hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        ) : null}

        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-[var(--color-muted)]">
            {greeting}
          </p>
          <h1 className="mt-0.5 truncate text-xl font-bold tracking-tight text-[var(--color-heading)] sm:text-2xl">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-0.5 text-sm text-[var(--color-body)]">{subtitle}</p>
          ) : null}
        </div>
      </div>

      {/* Right: Notification Center + live clock/date + optional account menu */}
      <div className="flex items-center gap-3">
        <NotificationBell />

        <div className="hidden flex-col items-end text-right sm:flex">
          <span
            suppressHydrationWarning
            className="text-lg font-bold tabular-nums text-[var(--color-heading)]"
          >
            {time}
          </span>
          <span suppressHydrationWarning className="text-xs text-[var(--color-muted)]">
            {date}
          </span>
        </div>

        {showAccountMenu ? (
          <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            aria-label="Menu tài khoản"
            className="focus-ring inline-flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1.5 text-sm font-semibold text-[var(--color-heading)] transition hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-surface-subtle)]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary)] text-xs font-bold text-white">
              {initials}
            </span>
            <span className="hidden max-w-[140px] truncate md:inline">
              {displayName || "Tài khoản"}
            </span>
            <ChevronDown className="h-4 w-4 text-[var(--color-muted)]" />
          </button>

          {dropdownOpen ? (
            <div
              role="menu"
              className="absolute right-0 z-30 mt-2 w-56 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-1.5 shadow-[var(--shadow-card-hover)]"
            >
              {displayName ? (
                <div className="border-b border-[var(--color-border-subtle)] px-3 py-2">
                  <p className="truncate text-sm font-bold text-[var(--color-heading)]">
                    {displayName}
                  </p>
                </div>
              ) : null}

              <div className="py-1">
                <Link
                  href="/profile"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                  className="focus-ring flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-body)] transition hover:bg-[var(--nav-hover-bg)] hover:text-[var(--color-heading)]"
                >
                  <User className="h-4 w-4 text-[var(--color-muted)]" />
                  <span>Thông tin cá nhân</span>
                </Link>
                <Link
                  href="/change-password"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                  className="focus-ring flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[var(--color-body)] transition hover:bg-[var(--nav-hover-bg)] hover:text-[var(--color-heading)]"
                >
                  <Settings className="h-4 w-4 text-[var(--color-muted)]" />
                  <span>Đổi mật khẩu</span>
                </Link>
              </div>

              <div className="border-t border-[var(--color-border-subtle)] pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={onLogout}
                  className="focus-ring flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}