"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardList, House, Layers, RotateCcw } from "lucide-react";
import { TONES } from "@/constants/tones";

const TABS = [
  { label: "Tổng quan", href: "/dashboard/student", icon: House, tone: TONES.exam },
  { label: "Lịch học", href: "/dashboard/student/schedule", icon: CalendarDays, tone: TONES.class },
  { label: "Luyện đề", href: "/dashboard/student/practice-tests", icon: ClipboardList, tone: TONES.exam },
  { label: "Flashcards", href: "/dashboard/student/flashcards", icon: Layers, tone: TONES.words },
  { label: "Ôn tập", href: "/dashboard/student/review", icon: RotateCcw, tone: TONES.review },
];

/** Bottom navigation for students on phones and tablets. */
export default function StudentTabBar() {
  const pathname = usePathname() ?? "";
  return (
    <nav
      aria-label="Điều hướng nhanh"
      className="site-tab-bar fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-white px-1 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
    >
      {TABS.map(({ label, href, icon: Icon, tone }) => {
        const active =
          pathname === href || (href !== "/dashboard/student" && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            data-tone={tone}
            aria-current={active ? "page" : undefined}
            className={`focus-ring flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium ${
              active ? "font-semibold text-tone" : "text-slate-600"
            }`}
          >
            <span className={`flex h-7 w-12 items-center justify-center rounded-full ${active ? "bg-tone-soft" : ""}`}>
              <Icon className="h-5.5 w-5.5" aria-hidden="true" />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
