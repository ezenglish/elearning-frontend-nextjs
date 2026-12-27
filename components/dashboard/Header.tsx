"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Home, LogOut, Menu, Settings, User } from "lucide-react";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import { logout } from "@/lib/logout";
import NotificationBell from "@/components/notifications/NotificationBell";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  dashboardHref?: string;
};

export default function DashboardHeader({
  title,
  subtitle,
  onOpenMobileMenu,
  showAccountMenu = false,
  dashboardHref,
}: DashboardHeaderProps) {
  const router = useRouter();
  const auth = useAuthSnapshot();
  const [now, setNow] = useState(() => new Date());

  // Live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);

  const displayName = getDisplayName(auth.user);
  const initials = getInitials(displayName || "U");
  const { date, time } = formatDateTime(now);

  const onLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <header className="mb-6 flex items-start justify-between gap-3">
      {/* Left: mobile menu trigger + greeting + title */}
      <div className="flex min-w-0 items-start gap-3">
        {onOpenMobileMenu ? (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Mở menu điều hướng"
            className="focus-ring -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-heading)] transition hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        ) : null}

        <div className="min-w-0">
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-[var(--color-heading)] sm:text-[1.75rem]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-1 text-sm text-[var(--color-body)] sm:text-base">{subtitle}</p>
          ) : null}
        </div>
      </div>

      {/* Right: Notification Center + live clock/date + optional account menu */}
      <div className="flex shrink-0 items-center gap-3">
        <NotificationBell />

        <p suppressHydrationWarning className="hidden text-sm tabular-nums text-[var(--color-body)] md:block">
          {date}, {time}
        </p>

        {showAccountMenu ? (
          <DropdownMenu>
            <DropdownMenuTrigger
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
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-56 rounded-2xl border-[var(--color-border)] bg-[var(--color-card)] p-1.5 text-[var(--color-heading)] shadow-[var(--shadow-card-hover)]"
            >
              {displayName ? (
                <div className="border-b border-[var(--color-border-subtle)] px-3 py-2">
                  <p className="truncate text-sm font-bold text-[var(--color-heading)]">
                    {displayName}
                  </p>
                </div>
              ) : null}

              <div className="py-1">
                {dashboardHref ? (
                  <DropdownMenuItem
                    asChild
                    className="rounded-xl px-3 py-2.5 font-medium text-[var(--color-body)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--color-heading)] focus:bg-[var(--nav-hover-bg)]"
                  >
                    <Link href={dashboardHref}>
                      <Home className="h-4 w-4 text-[var(--color-muted)]" />
                      <span>Tổng quan</span>
                    </Link>
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem
                  asChild
                  className="rounded-xl px-3 py-2.5 font-medium text-[var(--color-body)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--color-heading)] focus:bg-[var(--nav-hover-bg)]"
                >
                  <Link href="/profile">
                    <User className="h-4 w-4 text-[var(--color-muted)]" />
                    <span>Thông tin cá nhân</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  asChild
                  className="rounded-xl px-3 py-2.5 font-medium text-[var(--color-body)] hover:bg-[var(--nav-hover-bg)] hover:text-[var(--color-heading)] focus:bg-[var(--nav-hover-bg)]"
                >
                  <Link href="/change-password">
                    <Settings className="h-4 w-4 text-[var(--color-muted)]" />
                    <span>Đổi mật khẩu</span>
                  </Link>
                </DropdownMenuItem>
              </div>

              <DropdownMenuSeparator className="border-[var(--color-border-subtle)] bg-[var(--color-border-subtle)]" />
              <div className="pt-1">
                <DropdownMenuItem
                  onClick={onLogout}
                  className="w-full rounded-xl px-3 py-2.5 font-semibold text-red-600 hover:bg-red-50 focus:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Đăng xuất</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </header>
  );
}
