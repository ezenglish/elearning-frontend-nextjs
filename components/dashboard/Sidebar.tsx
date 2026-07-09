"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type SidebarItem = {
  label: string;
  href: string;
};

type SidebarProps = {
  roleLabel: string;
  items: SidebarItem[];
  onNavigate?: () => void;
};

export default function Sidebar({ roleLabel, items, onNavigate }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="h-full w-72 border-r border-slate-200 bg-white">
      <div className="p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Bảng điều khiển
        </p>
        <p className="mt-1 text-lg font-bold tracking-tight text-slate-900">
          {roleLabel}
        </p>
      </div>

      <nav className="px-3 pb-5">
        {items.map((item) => {
          const isActive =
            pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`mb-1 flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {item.label}
              <span
                className={`h-2 w-2 rounded-full ${
                  isActive ? "bg-blue-600" : "bg-transparent"
                }`}
              />
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

