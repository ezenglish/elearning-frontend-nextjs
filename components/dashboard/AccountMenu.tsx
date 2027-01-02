"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, Bug, ChevronDown, House, KeyRound, LogOut, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { bugReportHref } from "@/constants/routes";
import { getDisplayName, getInitials } from "@/lib/user-display";
import { logout } from "@/lib/logout";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";

const itemClass =
  "gap-3 rounded-lg px-3 py-2.5 font-medium text-slate-900 hover:bg-slate-100 focus:bg-slate-100";

/** Avatar and name in the page header, with the account links behind it. */
export default function AccountMenu({
  roleLabel,
  homeHref,
  coursesHref,
}: {
  roleLabel?: string;
  homeHref: string;
  /** Students only: their list of classes. */
  coursesHref?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuthSnapshot();
  const name = getDisplayName(user) || "Tài khoản";

  const avatar = (
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">
      {getInitials(name)}
    </span>
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Menu tài khoản của ${name}`}
        className="focus-ring inline-flex h-11 items-center gap-2 rounded-lg text-sm font-semibold text-slate-900 hover:text-primary-hover"
      >
        {avatar}
        <span className="max-w-40 truncate">{name}</span>
        <ChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-65 rounded-2xl border-border bg-white p-1.5 shadow-lg">
        <div className="flex items-center gap-3 px-3 py-2.5">
          {avatar}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">{name}</p>
            {roleLabel ? <p className="text-xs font-medium text-slate-600">{roleLabel}</p> : null}
          </div>
        </div>
        <DropdownMenuSeparator className="my-1 bg-border" />
        <DropdownMenuItem asChild className={itemClass}>
          <Link href={homeHref}>
            <House className="h-4.5 w-4.5" aria-hidden="true" />
            {coursesHref ? "Trang học tập" : "Tổng quan"}
          </Link>
        </DropdownMenuItem>
        {coursesHref ? (
          <DropdownMenuItem asChild className={itemClass}>
            <Link href={coursesHref}>
              <BookOpen className="h-4.5 w-4.5" aria-hidden="true" />
              Khóa học của tôi
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/profile">
            <User className="h-4.5 w-4.5" aria-hidden="true" />
            Thông tin cá nhân
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClass}>
          <Link href="/change-password">
            <KeyRound className="h-4.5 w-4.5" aria-hidden="true" />
            Đổi mật khẩu
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={itemClass}>
          <Link href={bugReportHref(pathname)}>
            <Bug className="h-4.5 w-4.5" aria-hidden="true" />
            Báo lỗi
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="my-1 bg-border" />
        <DropdownMenuItem
          onClick={() => {
            logout();
            router.replace("/login");
          }}
          className="w-full gap-3 rounded-lg px-3 py-2.5 font-medium text-red-700 hover:bg-red-50 focus:bg-red-50"
        >
          <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
