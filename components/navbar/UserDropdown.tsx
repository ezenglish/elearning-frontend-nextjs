"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { bugReportHref } from "@/constants/routes";
import { getInitials } from "@/lib/user-display";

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
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);

    return () => {
      media.removeEventListener("change", update);
    };
  }, []);

  const itemClass =
    "rounded-xl px-3 py-2 font-medium text-slate-700 hover:bg-slate-100 focus:bg-slate-100";

  return (
    <DropdownMenu open={open} onOpenChange={setOpen} hover={isDesktop}>
      <DropdownMenuTrigger className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-primary/50 hover:text-primary">
        {/* A phone has no room for the whole name next to the logo, the bell and the menu. */}
        <span className="sm:hidden" aria-hidden="true">
          {getInitials(userName)}
        </span>
        <span className="max-w-32 truncate max-sm:sr-only">{userName || "Tài khoản"}</span>
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-56 rounded-2xl p-2 shadow-sm"
      >
        <DropdownMenuItem asChild className={itemClass}>
          <Link href={dashboardHref}>Trang học tập</Link>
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
        <DropdownMenuItem asChild className={itemClass}>
          <Link href={bugReportHref(pathname)}>Báo lỗi</Link>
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
