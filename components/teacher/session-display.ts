import type { CourseSession, SessionStatus } from "@/src/types/session.type";

export const STATUS_LABELS: Record<SessionStatus, string> = {
  scheduled: "Sắp diễn ra",
  in_progress: "Đang diễn ra",
  completed: "Đã hoàn thành",
  cancelled: "Đã hủy",
};

export const STATUS_STYLES: Record<SessionStatus, string> = {
  scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-amber-50 text-amber-700 border-amber-200",
  completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
};

export function getSessionLabel(session: CourseSession): string {
  const title = session.title.trim();
  if (/^session\s+\d+/i.test(title)) return title;
  return `Session ${session.session_number} - ${title}`;
}

export function formatDate(value: string): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("vi-VN");
}

export function formatTime(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  const match = value.match(/(\d{1,2}:\d{2})/);
  return match?.[1] ?? value;
}

export function formatTimeRange(start: string, end: string): string {
  const formattedStart = formatTime(start);
  const formattedEnd = formatTime(end);
  if (formattedStart && formattedEnd) return `${formattedStart} - ${formattedEnd}`;
  return formattedStart || formattedEnd || "—";
}

export function applySessionOrder(sessions: CourseSession[]): CourseSession[] {
  return sessions.map((session, index) => ({
    ...session,
    session_number: index + 1,
  }));
}
