"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardList, House, Layers, RotateCcw } from "lucide-react";

const TABS = [
  { label: "Tổng quan", href: "/dashboard/student", icon: House },
  { label: "Lịch học", href: "/dashboard/student/schedule", icon: CalendarDays },
  { label: "Luyện đề", href: "/dashboard/student/practice-tests", icon: ClipboardList },
  { label: "Flashcards", href: "/dashboard/student/flashcards", icon: Layers },
  { label: "Ôn tập", href: "/dashboard/student/review", icon: RotateCcw },
];

/** Bottom navigation for students on phones and tablets. */
export default function StudentTabBar() {
  const pathname = usePathname() ?? "";
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-white px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
    >
      {TABS.map(({ label, href, icon: Icon }) => {
        const active =
          pathname === href || (href !== "/dashboard/student" && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`focus-ring flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium ${
              active ? "text-primary-hover" : "text-slate-600"
            }`}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
