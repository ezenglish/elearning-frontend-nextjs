"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Bug, LogOut, Settings, User, X } from "lucide-react";
import { logout } from "@/lib/logout";
import BrandLogo from "@/components/BrandLogo";
import { bugReportHref } from "@/constants/routes";
import type { Tone } from "@/constants/tones";
import type { Permission } from "@/lib/permissions";

export type SidebarItem = {
  label: string;
  href: string;
  icon?: React.ReactNode;
  /** Colour of the icon; grey without one. */
  tone?: Tone;
  group?: string;
  exact?: boolean;
  /** Who sees the item and its pages. "admin": the admin role only. */
  permission?: Permission | "admin";
};

type SidebarProps = {
  items: SidebarItem[];
  onNavigate?: () => void;
  onClose?: () => void;
  isMobileDrawer?: boolean;
};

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
    return pathname === itemPath;
  }
  return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
}

export default function Sidebar({
  items,
  onNavigate,
  onClose,
  isMobileDrawer = false,
}: SidebarProps) {
  const pathname = usePathname() ?? "";
  const router = useRouter();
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
    logout();
    onNavigate?.();
    router.replace("/login");
  };

  return (
    <aside
      aria-label="Thanh điều hướng chính"
      className="flex h-full w-full min-w-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-sidebar)] text-[var(--foreground)]"
    >
      {/* Brand section */}
      <div className="flex shrink-0 items-center justify-between gap-3 px-4 pb-3 pt-5">
        <Link
          href="/"
          onClick={onNavigate}
          className="focus-ring flex min-w-0 items-center gap-3 rounded-xl"
        >
          <BrandLogo className="h-14" />
        </Link>

        {isMobileDrawer && onClose ? (
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Đóng menu điều hướng"
            className="focus-ring inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--color-muted)] transition hover:bg-[var(--color-secondary-light)] hover:text-[var(--color-heading)]"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Grouped Navigation — independent scroll */}
      <nav className="flex-1 overflow-y-auto px-4 pb-4" aria-label="Menu vai trò">
        <div className="space-y-3">
          {groupedItems.map((group, index) => (
            <div key={group.title}>
              {/* The first group needs no name: it is the main menu. */}
              {index > 0 ? (
                <p className="px-3.5 pb-1 pt-2 text-xs font-medium text-slate-600">{group.title}</p>
              ) : null}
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
                        data-tone={item.tone}
                        className={`shrink-0 ${
                          isActive || item.tone
                            ? "text-tone"
                            : "text-[var(--nav-icon)] group-hover:text-[var(--color-heading)]"
                        }`}
                      >
                        {item.icon ?? null}
                      </span>
                      <span className="flex-1">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>

      {/* On desktop these links live in the account menu of the page header. */}
      {isMobileDrawer ? (
      <div className="shrink-0 border-t border-border p-4">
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
          <Link
            href={bugReportHref(pathname)}
            aria-current={pathname.startsWith("/dashboard/bug-reports") ? "page" : undefined}
            onClick={onNavigate}
            className={`nav-item-base ${
              pathname.startsWith("/dashboard/bug-reports") ? "nav-item-active" : "nav-item-inactive"
            }`}
          >
            <Bug className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">Báo lỗi</span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="focus-ring flex w-full items-center gap-3 rounded-lg px-3.5 py-3 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">Đăng xuất</span>
          </button>
        </div>
      </div>
      ) : null}
    </aside>
  );
}
