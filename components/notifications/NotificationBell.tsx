"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePortalPosition } from "@/hooks/usePortalPosition";
import {
  Bell,
  BellOff,
  BellRing,
  CalendarClock,
  CalendarX,
  CheckCheck,
  ClipboardList,
  Megaphone,
  type LucideIcon,
} from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { storage } from "@/lib/storage";
import type { AppNotification, NotificationType } from "@/services/notification.service";

const TYPE_META: Record<NotificationType, { label: string; icon: LucideIcon; className: string }> = {
  SCHEDULE_CHANGED: {
    label: "Lịch học",
    icon: CalendarClock,
    className: "bg-blue-50 text-primary-hover",
  },
  SESSION_CANCELLED: {
    label: "Hủy buổi học",
    icon: CalendarX,
    className: "bg-red-50 text-red-600",
  },
  ASSIGNMENT_NEW: {
    label: "Bài tập mới",
    icon: ClipboardList,
    className: "bg-violet-50 text-violet-600",
  },
  ASSIGNMENT_UPDATED: {
    label: "Cập nhật bài tập",
    icon: ClipboardList,
    className: "bg-amber-50 text-amber-600",
  },
  ASSIGNMENT_REMINDER: {
    label: "Nhắc nộp bài",
    icon: BellRing,
    className: "bg-amber-50 text-amber-700",
  },
  STUDY_REMINDER: {
    label: "Nhắc học",
    icon: BellRing,
    className: "bg-blue-50 text-primary-hover",
  },
  CENTER: {
    label: "Trung tâm",
    icon: Megaphone,
    className: "bg-emerald-50 text-emerald-600",
  },
};

/** Where a notification leads, or null when there is nothing (left) to open. */
function getHref({ type, classId, sessionId, assignmentId }: AppNotification): string | null {
  const roles = (storage.getUser() as { roles?: string[] } | null)?.roles ?? [];
  if (!roles.includes("student")) {
    return classId ? `/dashboard/teacher/classes/${classId}` : null;
  }
  if (type === "STUDY_REMINDER") return "/dashboard/student";
  if (type.startsWith("ASSIGNMENT")) return assignmentId ? `/homework/${assignmentId}` : null;
  if (sessionId && type !== "SESSION_CANCELLED") {
    return `/dashboard/student/schedule/session/${sessionId}`;
  }
  return classId ? `/dashboard/student/schedule/${classId}` : null;
}

function formatRelativeTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 1) return "Vừa xong";
  if (diffMinutes < 60) return `${diffMinutes} phút trước`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} giờ trước`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} ngày trước`;

  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function NotificationItem({
  notification,
  onSelect,
}: {
  notification: AppNotification;
  onSelect: (id: string) => void;
}) {
  // An older page may meet a type that was added later.
  const meta = TYPE_META[notification.type] ?? TYPE_META.CENTER;
  const Icon = meta.icon;
  const isUnread = !notification.read;
  const href = getHref(notification);

  const content = (
    <>
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.className}`}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-2">
          <span
            className={`text-sm leading-5 ${
              isUnread
                ? "font-bold text-slate-900"
                : "font-semibold text-slate-600"
            }`}
          >
            {notification.title}
          </span>
          {isUnread ? (
            <span
              className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600"
              aria-label="Chưa đọc"
            />
          ) : null}
        </span>
        <span className="mt-0.5 block text-xs leading-5 text-slate-600">
          {notification.message}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-500">
          <span>{meta.label}</span>
          <span aria-hidden="true">•</span>
          <span>{formatRelativeTime(notification.createdAt)}</span>
        </span>
      </span>
    </>
  );

  const itemClass = `flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${
    isUnread ? "bg-blue-50/40" : "bg-white"
  }`;

  if (href) {
    return (
      <Link
        href={href}
        className={itemClass}
        onClick={() => onSelect(notification.id)}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={itemClass}
      onClick={() => onSelect(notification.id)}
    >
      {content}
    </button>
  );
}

/**
 * Notification Center bell: the user's notifications from the server with
 * unread/read state and navigation to related content.
 * Used in both the landing Navbar and the dashboard Header.
 */
export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelStyle = usePortalPosition({
    open,
    triggerRef,
    contentRef: panelRef,
    align: "end",
  });
  const { items, unreadCount, status, hasMore, loadMore, markRead, markAllRead } =
    useNotifications();

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (wrapperRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const badgeText = unreadCount > 9 ? "9+" : String(unreadCount);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0
            ? `Thông báo, ${unreadCount} chưa đọc`
            : "Thông báo"
        }
        aria-haspopup="dialog"
        aria-expanded={open}
        className="focus-ring relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-blue-300 hover:text-blue-600"
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold leading-none text-white">
            {badgeText}
          </span>
        ) : null}
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={panelRef}
              role="dialog"
              aria-label="Trung tâm thông báo"
              style={panelStyle}
              className="fixed z-[120] w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl border border-slate-200 bg-white shadow-2xl animate-fade-in"
            >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3.5">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-slate-900">Thông báo</h2>
              {unreadCount > 0 ? (
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-700">
                  {unreadCount} chưa đọc
                </span>
              ) : null}
            </div>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={() => void markAllRead()}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Đọc tất cả
              </button>
            ) : null}
          </div>

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <BellOff className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-slate-700">
                {status === "loading"
                  ? "Đang tải..."
                  : status === "error"
                    ? "Không thể tải thông báo"
                    : "Chưa có thông báo nào"}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Thay đổi lịch học, bài tập và thông báo từ trung tâm sẽ xuất hiện
                tại đây.
              </p>
            </div>
          ) : (
            <>
              <div className="max-h-[24rem] divide-y divide-slate-100 overflow-y-auto">
                {items.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    onSelect={(id) => {
                      void markRead(id);
                      setOpen(false);
                    }}
                  />
                ))}
              </div>
              {hasMore ? (
                <button
                  type="button"
                  onClick={() => void loadMore()}
                  className="w-full border-t border-slate-100 px-4 py-2.5 text-xs font-semibold text-blue-600 transition hover:bg-slate-50"
                >
                  Xem thêm
                </button>
              ) : null}
            </>
          )}
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
