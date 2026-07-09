"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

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
  const wrapperRef = useRef<HTMLDivElement>(null);
  const leaveTimerRef = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(media.matches);
    update();

    const onOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!wrapperRef.current?.contains(target)) setOpen(false);
    };

    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onEsc);
    media.addEventListener("change", update);

    return () => {
      window.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onEsc);
      media.removeEventListener("change", update);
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

  const onNameClick = () => {
    if (isDesktop) return;
    setOpen((prev) => !prev);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <button
        type="button"
        onClick={onNameClick}
        className="inline-flex rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
      >
        {userName || "Tài khoản"} <span className="ml-1">▼</span>
      </button>

      <div
        className={`absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_16px_40px_-18px_rgba(15,23,42,0.35)] transition ${
          open
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0"
        }`}
      >
        <Link
          href={dashboardHref}
          onClick={() => setOpen(false)}
          className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Dashboard
        </Link>

        {myCoursesHref && (
          <Link
            href={myCoursesHref}
            onClick={() => setOpen(false)}
            className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Khóa học của tôi
          </Link>
        )}

        <Link
          href="/change-password"
          onClick={() => setOpen(false)}
          className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Đổi mật khẩu
        </Link>
        <Link
          href="/profile"
          onClick={() => setOpen(false)}
          className="block rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          Thông tin cá nhân
        </Link>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            onLogout();
          }}
          className="mt-1 w-full rounded-xl bg-blue-600 px-3 py-2 text-left text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
