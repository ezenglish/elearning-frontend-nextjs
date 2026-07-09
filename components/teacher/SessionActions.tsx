"use client";

import { useEffect, useRef, useState } from "react";
import { sessionService } from "@/src/services/session.service";
import type { CourseSession } from "@/src/types/session.type";
import SessionEditModal from "./SessionEditModal";

function actionButtonClass(variant: "default" | "primary" | "danger" = "default") {
  const base =
    "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap";
  if (variant === "primary") {
    return `${base} border-blue-600 bg-blue-600 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50`;
  }
  if (variant === "danger") {
    return `${base} border-red-200 bg-red-50 text-red-700 hover:border-red-300 hover:bg-red-100`;
  }
  return `${base} border-slate-300 bg-white text-slate-700 hover:border-blue-500 hover:text-blue-700`;
}

type SessionActionsProps = {
  session: CourseSession;
  courseId: string;
  onDeleted: () => void;
  onEdited?: (updated: CourseSession) => void;
  onManageAssignments?: () => void;
  compact?: boolean;
};

export default function SessionActions({
  session,
  courseId,
  onDeleted,
  onEdited,
  onManageAssignments,
  compact = false,
}: SessionActionsProps) {
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const handleCopyLink = async () => {
    if (!session.meeting_url) return;
    try {
      await navigator.clipboard.writeText(session.meeting_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Sao chép link họp:", session.meeting_url);
    }
    setMenuOpen(false);
  };

  const handleJoinClass = () => {
    if (session.meeting_url) {
      window.open(session.meeting_url, "_blank", "noopener,noreferrer");
    }
    setMenuOpen(false);
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa "${session.title}"? Hành động này không thể hoàn tác.`
    );
    if (!confirmed) return;

    setIsDeleting(true);
    setMenuOpen(false);
    try {
      await sessionService.delete(courseId, session.id);
      onDeleted();
    } catch {
      window.alert("Không thể xóa buổi học. Vui lòng thử lại.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleManageAssignments = () => {
    setMenuOpen(false);
    onManageAssignments?.();
  };

  const openEdit = () => {
    setMenuOpen(false);
    setEditOpen(true);
  };

  const handleEditSuccess = (updated: CourseSession) => {
    onEdited?.(updated);
  };

  const menuItems = [
    { label: "Chỉnh sửa thông tin", onClick: openEdit },
    { label: "Quản lý bài tập", onClick: handleManageAssignments },
    { label: "Điểm danh", onClick: () => setMenuOpen(false) },
    {
      label: copied ? "Đã sao chép link" : "Sao chép link họp",
      onClick: handleCopyLink,
      disabled: !session.meeting_url,
    },
    {
      label: isDeleting ? "Đang xóa..." : "Xóa buổi học",
      onClick: handleDelete,
      danger: true,
      disabled: isDeleting,
    },
  ];

  return (
    <>
      {compact ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={actionButtonClass("primary")}
            onClick={handleJoinClass}
            disabled={!session.meeting_url}
            title={session.meeting_url ? undefined : "Chưa có link họp"}
          >
            Vào lớp
          </button>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              className={actionButtonClass()}
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              Thao tác
            </button>
            {menuOpen ? (
              <div className="absolute right-0 z-20 mt-1 w-52 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                {menuItems.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={item.disabled}
                    onClick={item.onClick}
                    className={`block w-full px-3 py-2 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      item.danger
                        ? "text-red-700 hover:bg-red-50"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" className={actionButtonClass()} onClick={openEdit}>
            Chỉnh sửa
          </button>
          <button
            type="button"
            className={actionButtonClass()}
            onClick={handleManageAssignments}
          >
            Quản lý bài tập
          </button>
          <button type="button" className={actionButtonClass()}>
            Điểm danh
          </button>
          <button
            type="button"
            className={actionButtonClass("primary")}
            onClick={handleJoinClass}
            disabled={!session.meeting_url}
            title={session.meeting_url ? undefined : "Chưa có link họp"}
          >
            Vào lớp
          </button>
          <button
            type="button"
            className={actionButtonClass()}
            onClick={handleCopyLink}
            disabled={!session.meeting_url}
          >
            {copied ? "Đã sao chép" : "Sao chép link họp"}
          </button>
          <button
            type="button"
            className={actionButtonClass("danger")}
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? "Đang xóa..." : "Xóa buổi học"}
          </button>
        </div>
      )}

      {/* Edit modal — rendered outside button group so it isn't clipped */}
      <SessionEditModal
        session={session}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSuccess={handleEditSuccess}
      />
    </>
  );
}
