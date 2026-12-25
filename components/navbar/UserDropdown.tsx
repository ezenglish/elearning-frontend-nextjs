"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type UserDropdownProps = {
  userName: string;
  dashboardHref: string;
  onLogout: () => void;
  /** When provided (student role), renders a "Khóa học của tôi" menu item */
  myCoursesHref?: string;
};

export default function UserDropdown({
  userName,
  dashboardHref,
  onLogout,
  myCoursesHref,
}: UserDropdownProps) {
  const leaveTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
    };
  }, []);

  const onMouseEnter = () => {
    if (!isDesktop) return;
    if (leaveTimerRef.current) window.clearTimeout(leaveTimerRef.current);
    setOpen(true);
  };

  const onMouseLeave = () => {
    if (!isDesktop) return;
    leaveTimerRef.current = window.setTimeout(() => setOpen(false), 120);
  };

  const itemClass =
    "rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 focus:bg-slate-100";

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <div onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
        <DropdownMenuTrigger className="inline-flex rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-[#2B6BF3]/50 hover:text-[#2B6BF3]">
          {userName || "Tài khoản"} <span className="ml-1">▼</span>
        </DropdownMenuTrigger>
      </div>

      <DropdownMenuContent
        align="end"
        className="w-56 rounded-2xl p-2 shadow-[0_16px_40px_-18px_rgba(15,23,42,0.35)]"
      >
        <DropdownMenuItem asChild className={itemClass}>
          <Link href={dashboardHref}>Dashboard</Link>
        </DropdownMenuItem>

        {myCoursesHref && (
          <DropdownMenuItem asChild className={itemClass}>
            <Link href={myCoursesHref}>Khóa học của tôi</Link>
          </DropdownMenuItem>
        )}

        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/change-password">Đổi mật khẩu</Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/profile">Thông tin cá nhân</Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1 bg-slate-200" />
        <DropdownMenuItem
          onClick={onLogout}
          className="w-full rounded-xl px-3 py-2 font-semibold text-red-600 hover:bg-red-50 focus:bg-red-50"
        >
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
