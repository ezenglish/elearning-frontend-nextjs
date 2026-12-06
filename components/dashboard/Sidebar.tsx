"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Settings, User, X } from "lucide-react";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import { storage } from "@/lib/storage";

export type SidebarItem = {
  label: string;
  href: string;
  icon?: React.ReactNode;
  group?: string;
  exact?: boolean;
};

type SidebarProps = {
  roleLabel: string;
  items: SidebarItem[];
  onNavigate?: () => void;
  onClose?: () => void;
  isMobileDrawer?: boolean;
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function getDisplayName(user: unknown): string {
  if (!user || typeof user !== "object") return "";
  const u = user as { full_name?: unknown; name?: unknown; email?: unknown };
  const fullName = typeof u.full_name === "string" ? u.full_name : "";
  const name = typeof u.name === "string" ? u.name : "";
  const email = typeof u.email === "string" ? u.email : "";
  return fullName || name || email;
}

function getUserEmail(user: unknown): string {
  if (!user || typeof user !== "object") return "";
  const u = user as { email?: unknown };
  return typeof u.email === "string" ? u.email : "";
}

const EXACT_ROOT_PATHS = new Set([
  "/dashboard/student",
  "/dashboard/teacher",
  "/dashboard/admin",
]);

function isSidebarItemActive(
  item: SidebarItem,
  pathname: string,
  activeHash: string
): boolean {
  const [itemPath, itemHash] = item.href.split("#");
  if (itemHash) {
    return pathname === itemPath && activeHash === `#${itemHash}`;
  }
  if (item.exact || EXACT_ROOT_PATHS.has(itemPath)) {
    return pathname === itemPath && (!activeHash || itemPath !== "/dashboard/admin");
  }
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}

export default function Sidebar({
  roleLabel,
  items,
  onNavigate,
  onClose,
  isMobileDrawer = false,
}: SidebarProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const auth = useAuthSnapshot();
  const [hashState, setHashState] = useState<{ pathname: string; hash: string }>({
    pathname,
    hash: "",
  });

  useEffect(() => {
    const onHashChange = () => {
      setHashState({ pathname, hash: window.location.hash || "" });
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [pathname]);

  const activeHash = hashState.pathname === pathname ? hashState.hash : "";

  const displayName = getDisplayName(auth.user);
  const email = getUserEmail(auth.user);
  const initials = getInitials(displayName || "U");

  const groupedItems = useMemo(() => {
    const groups: Array<{ title: string; items: SidebarItem[] }> = [];
    const byTitle = new Map<string, SidebarItem[]>();

    for (const item of items) {
      const title = item.group ?? "Điều hướng";
      let bucket = byTitle.get(title);
      if (!bucket) {
        bucket = [];
        byTitle.set(title, bucket);
        groups.push({ title, items: bucket });
      }
      bucket.push(item);
    }
    return groups;
  }, [items]);

  const onLogout = () => {
    storage.clearAll?.();
    onNavigate?.();
    router.replace("/login");
  };

  return (
    <aside
      aria-label="Thanh điều hướng chính"
      className="flex h-full w-full min-w-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-sidebar)] text-[var(--foreground)]"
    >
      {/* Brand section */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] px-5 py-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="focus-ring flex min-w-0 items-center gap-3 rounded-xl"
        >
          <Image
            src="/1.jpg"
            alt="Logo Easy English"
            width={38}
            height={38}
            className="h-9 w-9 shrink-0 rounded-xl object-cover ring-1 ring-slate-200/80"
          />
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-extrabold tracking-tight text-[var(--color-primary)]">
              EASY ENGLISH
            </span>
            <span className="block truncate text-[11px] font-medium text-[var(--color-muted)]">
              Nền tảng học tiếng Anh
            </span>
          </div>
        </Link>

        {isMobileDrawer && onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng menu điều hướng"
            className="focus-ring inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--color-muted)] transition hover:bg-[var(--color-secondary-light)] hover:text-[var(--color-heading)]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* User Profile Section */}
      <div className="shrink-0 border-b border-[var(--color-border-subtle)] px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-primary)] text-sm font-bold text-white shadow-sm shadow-[#2B6BF3]/25">
              {initials}
            </div>
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 block h-3 w-3 rounded-full border-2 border-white bg-emerald-400"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[var(--color-heading)]">
              {displayName || "Người dùng"}
            </p>
            {email ? (
              <p className="truncate text-xs text-[var(--color-muted)]">{email}</p>
            ) : null}
          </div>
        </div>

        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-primary-light)] px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
          <span className="text-xs font-semibold text-[var(--color-primary)]">
            {roleLabel}
          </span>
        </div>
      </div>

      {/* Grouped Navigation — independent scroll */}
      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Menu vai trò">
        <div className="space-y-5">
          {groupedItems.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-[var(--color-subtle)]">
                {group.title}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = isSidebarItemActive(item, pathname, activeHash);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => {
                        const hashIdx = item.href.indexOf("#");
                        setHashState({
                          pathname: hashIdx >= 0 ? item.href.slice(0, hashIdx) : item.href,
                          hash: hashIdx >= 0 ? item.href.slice(hashIdx) : "",
                        });
                        onNavigate?.();
                      }}
                      className={`nav-item-base group ${
                        isActive ? "nav-item-active" : "nav-item-inactive"
                      }`}
                    >
                      <span
                        className={`shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                          isActive
                            ? "text-white"
                            : "text-[var(--nav-icon)] group-hover:text-[var(--color-heading)]"
                        }`}
                      >
                        {item.icon ?? null}
                      </span>
                      <span className="flex-1 truncate">{item.label}</span>
                      {isActive ? (
                        <span className="ml-auto flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20">
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* Bottom section — existing settings & account actions only */}
      <div className="shrink-0 border-t border-[var(--color-border-subtle)] bg-[var(--color-surface-subtle)]/60 p-3">
        <div className="space-y-1">
          <Link
            href="/profile"
            aria-current={pathname === "/profile" ? "page" : undefined}
            onClick={onNavigate}
            className={`nav-item-base ${
              pathname === "/profile" ? "nav-item-active" : "nav-item-inactive"
            }`}
          >
            <User className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">Thông tin cá nhân</span>
          </Link>
          <Link
            href="/change-password"
            aria-current={pathname === "/change-password" ? "page" : undefined}
            onClick={onNavigate}
            className={`nav-item-base ${
              pathname === "/change-password"
                ? "nav-item-active"
                : "nav-item-inactive"
            }`}
          >
            <Settings className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">Đổi mật khẩu</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="focus-ring flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">Đăng xuất</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
