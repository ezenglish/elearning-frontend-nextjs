"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuthSnapshot } from "@/src/lib/useAuthSnapshot";
import { storage } from "@/src/lib/storage";

export type SidebarItem = {
  label: string;
  href: string;
  icon?: React.ReactNode;
};

type SidebarProps = {
  roleLabel: string;
  items: SidebarItem[];
  onNavigate?: () => void;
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

export default function Sidebar({ roleLabel, items, onNavigate }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuthSnapshot();

  const displayName = getDisplayName(auth.user);
  const email = getUserEmail(auth.user);
  const initials = getInitials(displayName || "U");

  const onLogout = () => {
    storage.clearAll?.();
    onNavigate?.();
    router.replace("/login");
  };

  return (
    <aside className="flex h-full w-72 flex-col border-r border-slate-200/80 bg-white">
      {/* User Profile Section */}
      <div className="border-b border-slate-100 p-5">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00A667] to-[#2B6BF3] text-sm font-bold text-white shadow-md shadow-[#00A667]/20">
              {initials}
            </div>
            {/* Online indicator */}
            <span className="absolute -bottom-0.5 -right-0.5 block h-3 w-3 rounded-full border-2 border-white bg-emerald-400" />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-900">
              {displayName || "Người dùng"}
            </p>
            <p className="truncate text-xs text-slate-400">{email}</p>
          </div>
        </div>

        {/* Role badge */}
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#00A667]/10 px-3 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00A667]" />
          <span className="text-xs font-semibold text-[#00A667]">{roleLabel}</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
          Điều hướng
        </p>
        <div className="space-y-0.5">
          {items.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard/student" &&
                item.href !== "/dashboard/teacher" &&
                pathname.startsWith(item.href + "/"));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-150 ${isActive
                  ? "bg-[#00A667] text-white shadow-sm shadow-[#00A667]/25"
                  : "text-[#6B7280] hover:bg-[#F0FBF6] hover:text-[#1F2937]"
                  }`}
              >
                <span
                  className={`flex-shrink-0 transition-transform duration-150 group-hover:scale-110 ${isActive ? "text-white" : "text-[#9CA3AF] group-hover:text-[#1F2937]"
                    }`}
                >
                  {item.icon ?? null}
                </span>
                <span className="flex-1">{item.label}</span>
                {isActive && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-white/20">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
