"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { courseService } from "@/src/services/course.service";
import { sessionService } from "@/src/services/session.service";
import type { Course } from "@/src/types/course.type";
import type { CourseSession, SessionStatus } from "@/src/types/session.type";

type CourseSessionsViewProps = {
  courseId: string;
};

const STATUS_LABELS: Record<SessionStatus, string> = {
  scheduled: "Sắp diễn ra",
  in_progress: "Đang diễn ra",
  completed: "Đã hoàn thành",
  cancelled: "Đã hủy",
};

const STATUS_STYLES: Record<SessionStatus, string> = {
  scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

function formatLevel(level: Course["level"]): string {
  const labels: Record<Course["level"], string> = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  };
  return labels[level] ?? level;
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);
}

function formatDate(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("vi-VN");
}

function formatTimeRange(start: string, end: string): string {
  if (start && end) return `${start} - ${end}`;
  return start || end || "—";
}

function actionButtonClass(variant: "default" | "primary" | "danger" = "default") {
  const base =
    "rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition whitespace-nowrap";
  if (variant === "primary") {
    return `${base} border-blue-600 bg-blue-600 text-white hover:bg-blue-700`;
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
};

function SessionActions({ session, courseId, onDeleted }: SessionActionsProps) {
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCopyLink = async () => {
    if (!session.meeting_url) return;
    try {
      await navigator.clipboard.writeText(session.meeting_url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Sao chép link họp:", session.meeting_url);
    }
  };

  const handleJoinClass = () => {
    if (session.meeting_url) {
      window.open(session.meeting_url, "_blank", "noopener,noreferrer");
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa "${session.title}"? Hành động này không thể hoàn tác.`
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await sessionService.delete(courseId, session.id);
      onDeleted();
    } catch {
      window.alert("Không thể xóa buổi học. Vui lòng thử lại.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-1.5">
      <button type="button" className={actionButtonClass()}>
        Xem chi tiết
      </button>
      <button type="button" className={actionButtonClass()}>
        Chỉnh sửa
      </button>
      <button type="button" className={actionButtonClass()}>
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
      <button type="button" className={actionButtonClass()}>
        Quản lý tài liệu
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
  );
}

export default function CourseSessionsView({ courseId }: CourseSessionsViewProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [sessions, setSessions] = useState<CourseSession[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const sessionData = await sessionService.listByCourse(courseId);

setSessions(sessionData);
      
      setSessions(sessionData);
    } catch {
      setError("Không thể tải thông tin khóa học hoặc danh sách buổi học.");
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredSessions = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return sessions;

    return sessions.filter((session) => {
      const haystack = [
        session.title,
        session.content,
        session.scheduled_date,
        session.start_time,
        session.end_time,
        STATUS_LABELS[session.status],
        String(session.session_number),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(keyword);
    });
  }, [sessions, search]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-slate-200" />
        <div className="soft-card h-36 animate-pulse rounded-2xl border border-slate-200" />
        <div className="soft-card h-64 animate-pulse rounded-2xl border border-slate-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/teacher"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
        >
          ← Quay lại
        </Link>
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/teacher#noi-dung"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
          >
            ← Quay lại
          </Link>
          <button
            type="button"
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
          >
            Thêm buổi học
          </button>
        </div>

        <div className="relative w-full lg:max-w-sm">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm kiếm buổi học..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />
          <svg
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {course ? (
        <div className="soft-card rounded-2xl border border-slate-200 p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{course.title}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {course.short_description || course.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
                <span>
                  <span className="text-slate-400">Trình độ:</span>{" "}
                  <span className="font-medium text-slate-900">{formatLevel(course.level)}</span>
                </span>
                <span>
                  <span className="text-slate-400">Ngôn ngữ:</span>{" "}
                  <span className="font-medium text-slate-900">{course.language}</span>
                </span>
                <span>
                  <span className="text-slate-400">Giá:</span>{" "}
                  <span className="font-medium text-slate-900">{formatPrice(course.price)}</span>
                </span>
                <span>
                  <span className="text-slate-400">Tổng buổi học:</span>{" "}
                  <span className="font-medium text-slate-900">{sessions.length}</span>
                </span>
              </div>
            </div>
            <button type="button" className={actionButtonClass()}>
              Quản lý tài liệu
            </button>
          </div>
        </div>
      ) : null}

      {filteredSessions.length === 0 ? (
        <div className="soft-card rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-sm text-slate-600">
            {search
              ? "Không tìm thấy buổi học phù hợp."
              : "Chưa có buổi học nào. Hãy thêm buổi học đầu tiên."}
          </p>
        </div>
      ) : (
        <>
          <div className="soft-card hidden overflow-hidden rounded-2xl border border-slate-200 lg:block">
            <div className="max-h-[calc(100vh-20rem)] overflow-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
                <thead className="sticky top-0 z-10 bg-slate-50 shadow-sm">
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-4 py-3.5">STT</th>
                    <th className="px-4 py-3.5">Buổi học</th>
                    <th className="px-4 py-3.5">Ngày</th>
                    <th className="px-4 py-3.5">Giờ</th>
                    <th className="px-4 py-3.5">Nội dung</th>
                    <th className="px-4 py-3.5">Bài tập</th>
                    <th className="px-4 py-3.5">Tài liệu</th>
                    <th className="px-4 py-3.5">Trạng thái</th>
                    <th className="px-4 py-3.5 min-w-[520px]">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSessions.map((session) => (
                    <tr
                      key={session.id}
                      className="border-b border-slate-100 align-top last:border-0 hover:bg-blue-50/30"
                    >
                      <td className="px-4 py-4 font-medium text-slate-500">
                        {session.session_number}
                      </td>
                      <td className="px-4 py-4 font-medium text-slate-900">{session.title}</td>
                      <td className="px-4 py-4 text-slate-700">
                        {formatDate(session.scheduled_date)}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {formatTimeRange(session.start_time, session.end_time)}
                      </td>
                      <td className="px-4 py-4 text-slate-700">{session.content || "—"}</td>
                      <td className="px-4 py-4 text-slate-700">
                        {session.homework_count > 0 ? `${session.homework_count} bài` : "—"}
                      </td>
                      <td className="px-4 py-4 text-slate-700">
                        {session.materials_count > 0 ? `${session.materials_count} tài liệu` : "—"}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[session.status]}`}
                        >
                          {STATUS_LABELS[session.status]}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <SessionActions
                          session={session}
                          courseId={courseId}
                          onDeleted={loadData}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4 lg:hidden">
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                className="soft-card rounded-2xl border border-slate-200 p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Buổi {session.session_number}
                    </p>
                    <h3 className="mt-1 text-base font-bold text-slate-900">{session.title}</h3>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[session.status]}`}
                  >
                    {STATUS_LABELS[session.status]}
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-sm text-slate-600">
                  <p>
                    <span className="text-slate-400">Ngày:</span>{" "}
                    {formatDate(session.scheduled_date)}
                  </p>
                  <p>
                    <span className="text-slate-400">Giờ:</span>{" "}
                    {formatTimeRange(session.start_time, session.end_time)}
                  </p>
                  <p>
                    <span className="text-slate-400">Nội dung:</span> {session.content || "—"}
                  </p>
                </div>

                <div className="mt-4">
                  <SessionActions
                    session={session}
                    courseId={courseId}
                    onDeleted={loadData}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
