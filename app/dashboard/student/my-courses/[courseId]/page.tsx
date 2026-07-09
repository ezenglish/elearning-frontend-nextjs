"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { courseService } from "@/src/services/course.service";
import { sessionService } from "@/src/services/session.service";
import { materialService } from "@/src/services/material.service";
import { assignmentService } from "@/src/services/assignment.service";
import type { Course } from "@/src/types/course.type";
import type { CourseSession } from "@/src/types/session.type";
import type { SessionMaterial } from "@/src/types/material.type";
import type { SessionAssignment } from "@/src/types/assignment.type";

/* ═══════════════════════════════════════════
   Constants
═══════════════════════════════════════════ */
const LEVEL_LABELS: Record<string, string> = {
  beginner: "Cơ bản",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
};
const LEVEL_COLORS: Record<string, string> = {
  beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
  intermediate: "bg-amber-50 text-amber-700 border-amber-200",
  advanced: "bg-rose-50 text-rose-700 border-rose-200",
};
const STATUS_META: Record<
  CourseSession["status"],
  { label: string; dot: string; badge: string }
> = {
  scheduled: { label: "Sắp học", dot: "bg-blue-500", badge: "bg-blue-50 text-blue-700 border-blue-200" },
  in_progress: { label: "Đang học", dot: "bg-amber-500 animate-pulse", badge: "bg-amber-50 text-amber-700 border-amber-200" },
  completed: { label: "Đã hoàn thành", dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  cancelled: { label: "Đã hủy", dot: "bg-rose-400", badge: "bg-rose-50 text-rose-600 border-rose-200" },
};

const ALLOWED_MIME = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-powerpoint",
]);

function isSupportedDoc(mime?: string) {
  return mime ? ALLOWED_MIME.has(mime) : false;
}

function docIcon(mime?: string) {
  if (mime === "application/pdf") return "📄";
  if (mime?.includes("presentation") || mime?.includes("powerpoint")) return "📊";
  return "📎";
}

function formatBytes(bytes?: number): string {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function formatDate(dateStr: string): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatTime(t: string): string {
  if (!t) return "";
  return t.slice(0, 5);
}

/* ═══════════════════════════════════════════
   Skeleton
═══════════════════════════════════════════ */
function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-56 w-full rounded-2xl bg-slate-100" />
      <div className="space-y-3">
        <div className="h-5 w-1/3 rounded-lg bg-slate-100" />
        <div className="h-3 w-full rounded-lg bg-slate-100" />
        <div className="h-3 w-2/3 rounded-lg bg-slate-100" />
      </div>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="h-16 w-full rounded-2xl bg-slate-100" />
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Materials Panel
═══════════════════════════════════════════ */
interface MaterialsPanelProps {
  sessionId: string;
}
function MaterialsPanel({ sessionId }: MaterialsPanelProps) {
  const [materials, setMaterials] = useState<SessionMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;

    materialService
      .listBySession(sessionId)
      .then((data) => setMaterials(data.filter((m) => isSupportedDoc(m.mime_type))))
      .catch(() => setMaterials([]))
      .finally(() => setLoading(false));
  }, [sessionId]);

  async function handleDownload(m: SessionMaterial) {
    setDownloading(m.id);
    try {
      await materialService.download(m);
    } finally {
      setDownloading(null);
    }
  }

  if (loading) {
    return (
      <div className="mt-3 space-y-2 animate-pulse">
        {[1, 2].map((i) => (
          <div key={i} className="h-12 rounded-xl bg-slate-100" />
        ))}
      </div>
    );
  }

  if (materials.length === 0) {
    return (
      <p className="mt-3 text-xs italic text-slate-400">
        Không có tài liệu PDF hoặc PowerPoint cho buổi học này.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      {materials.map((m) => (
        <div
          key={m.id}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
        >
          <span className="text-xl leading-none">{docIcon(m.mime_type)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800">{m.name}</p>
            {m.file_size != null && (
              <p className="text-xs text-slate-400">{formatBytes(m.file_size)}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => handleDownload(m)}
            disabled={downloading === m.id}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700 disabled:opacity-50"
          >
            {downloading === m.id ? (
              <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
            ) : (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            )}
            Tải xuống
          </button>
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Assignment display helpers
═══════════════════════════════════════════ */
/** UUID v4 pattern detector */
function isUUID(s: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s.trim());
}

/** Human-readable labels for assignment types */
const ASSIGNMENT_TYPE_LABELS: Record<string, string> = {
  toeic_listening: "TOEIC Listening",
  toeic_reading: "TOEIC Reading",
  toeic_full: "TOEIC Full Test",
  quiz: "Quiz tổng hợp",
};

/**
 * Trả về title có nghĩa:
 * - Nếu title không phải UUID và không rỗng → dùng luôn
 * - Nếu assignment_type có nhãn → dùng nhãn đó
 * - Fallback: "Bài tập #index"
 */
function resolveTitle(
  a: SessionAssignment,
  index: number
): string {
  if (a.title && !isUUID(a.title)) return a.title;
  if (a.assignment_type) {
    return ASSIGNMENT_TYPE_LABELS[a.assignment_type] ?? a.assignment_type;
  }
  return `Bài tập #${index + 1}`;
}

/**
 * Trả về description hiển thị hoặc null.
 * Ẩn nếu:
 * - Là UUID
 * - Là từ đơn tiếng Anh ngắn (placeholder từ backend)
 * - Trùng với title
 */
function resolveDescription(
  a: SessionAssignment,
  displayTitle: string
): string | null {
  const desc = a.description?.trim();
  if (!desc) return null;
  if (isUUID(desc)) return null;
  if (desc === displayTitle) return null;
  // Ẩn nếu là từ đơn tiếng Anh thuần (không dấu tiếng Việt, không khoảng trắng)
  if (/^[A-Za-z]+$/.test(desc) && desc.length < 30) return null;
  return desc;
}

/* ═══════════════════════════════════════════
   Assignments Panel
   Mỗi bài tập → nút "Làm bài" → navigate /homework/:assignmentId
═══════════════════════════════════════════ */
interface AssignmentsPanelProps {
  sessionId: string;
}
function AssignmentsPanel({ sessionId }: AssignmentsPanelProps) {
  const router = useRouter();
  const [assignments, setAssignments] = useState<SessionAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;

    assignmentService
      .listBySession(sessionId)
      .then(setAssignments)
      .catch(() => setAssignments([]))
      .finally(() => setLoading(false));
  }, [sessionId]);

  async function handleStart(a: SessionAssignment) {
    setLoadingId(a.id);
    // Navigate to the full-screen homework page which handles start/resume/submit
    router.push(`/homework/${a.id}`);
  }

  if (loading) {
    return (
      <div className="mt-3 space-y-2 animate-pulse">
        <div className="h-14 rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (assignments.length === 0) {
    return (
      <p className="mt-3 text-xs italic text-slate-400">
        Chưa có bài tập nào cho buổi học này.
      </p>
    );
  }

  return (
    <div className="mt-3 space-y-2">
      {assignments.map((a, idx) => {
        const displayTitle = resolveTitle(a, idx);
        const displayDesc = resolveDescription(a, displayTitle);
        const typeLabel = a.assignment_type
          ? (ASSIGNMENT_TYPE_LABELS[a.assignment_type] ?? a.assignment_type)
          : null;
        // Chỉ hiện badge type nếu title không đã chứa thông tin type
        const showTypeBadge = typeLabel && !displayTitle.includes(typeLabel);

        return (
          <div
            key={a.id}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3"
          >
            <span className="text-lg leading-none">📝</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-medium text-slate-800">{displayTitle}</p>
                {showTypeBadge && (
                  <span className="shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-500">
                    {typeLabel}
                  </span>
                )}
              </div>
              {displayDesc && (
                <p className="mt-0.5 truncate text-xs text-slate-400">{displayDesc}</p>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-3">
                {a.question_count != null && a.question_count > 0 && (
                  <span className="text-xs text-slate-400">{a.question_count} câu hỏi</span>
                )}
                {a.time_limit != null && a.time_limit > 0 && (
                  <span className="text-xs text-slate-400">{a.time_limit} phút</span>
                )}
                {a.deadline && (
                  <span className="text-xs text-slate-400">
                    Hạn:{" "}
                    <span className="font-medium text-amber-600">{formatDate(a.deadline)}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Status badge or action button */}
            {a.status === "closed" || a.status === "archived" ? (
              <span className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-400">
                Đã đóng
              </span>
            ) : (
              <button
                type="button"
                onClick={() => handleStart(a)}
                disabled={loadingId === a.id}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-blue-500/25 transition hover:bg-blue-700 disabled:opacity-60"
              >
                {loadingId === a.id ? (
                  <svg className="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                ) : (
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                Làm bài
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Session Row
═══════════════════════════════════════════ */
interface SessionRowProps {
  session: CourseSession;
}

type SubPanel = "materials" | "assignments" | null;

function SessionRow({ session }: SessionRowProps) {
  const [open, setOpen] = useState(false);
  const [subPanel, setSubPanel] = useState<SubPanel>(null);
  const meta = STATUS_META[session.status] ?? STATUS_META.scheduled;

  function toggleSubPanel(panel: SubPanel) {
    setSubPanel((prev) => (prev === panel ? null : panel));
  }

  return (
    <div
      className={`rounded-2xl border transition-all duration-200 ${
        open
          ? "border-blue-200 bg-blue-50/40 shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      {/* ── Accordion header ── */}
      <button
        type="button"
        className="flex w-full items-center gap-4 px-5 py-4 text-left"
        onClick={() => {
          setOpen((p) => !p);
          if (open) setSubPanel(null);
        }}
        aria-expanded={open}
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-600">
          {session.session_number}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{session.title}</p>
          {(session.scheduled_date || session.start_time) && (
            <p className="mt-0.5 text-xs text-slate-500">
              {formatDate(session.scheduled_date)}
              {session.start_time && (
                <> · {formatTime(session.start_time)}{session.end_time && ` – ${formatTime(session.end_time)}`}</>
              )}
            </p>
          )}
        </div>

        <span className={`hidden shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold sm:inline-flex ${meta.badge}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
          {meta.label}
        </span>

        <svg
          className={`ml-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* ── Expanded body ── */}
      {open && (
        <div className="border-t border-slate-100 px-5 pb-5 pt-4 animate-fade-in">
          {/* Mobile status */}
          <span className={`mb-3 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold sm:hidden ${meta.badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
            {meta.label}
          </span>

          {session.content && (
            <p className="text-sm text-slate-600 leading-relaxed">{session.content}</p>
          )}

          {/* ── Action buttons row ── */}
          <div className="mt-4 flex flex-wrap gap-2">
            {/* Meeting link */}
            {session.meeting_url && (
              <a
                href={session.meeting_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition hover:bg-blue-700"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                </svg>
                Vào phòng học
              </a>
            )}

            {/* Materials button – always show (loads lazily) */}
            <button
              type="button"
              onClick={() => toggleSubPanel("materials")}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                subPanel === "materials"
                  ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                  : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
              }`}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
              Tài liệu
              {session.materials_count > 0 && (
                <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-xs text-indigo-700">
                  {session.materials_count}
                </span>
              )}
            </button>

            {/* Assignments button – only if has homework */}
            {session.homework_count > 0 && (
              <button
                type="button"
                onClick={() => toggleSubPanel("assignments")}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                  subPanel === "assignments"
                    ? "border-amber-400 bg-amber-50 text-amber-700"
                    : "border-slate-300 bg-white text-slate-700 hover:border-amber-400 hover:text-amber-700"
                }`}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
                </svg>
                Bài tập
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-xs text-amber-700">
                  {session.homework_count}
                </span>
              </button>
            )}
          </div>

          {/* ── Sub-panels ── */}
          {subPanel === "materials" && (
            <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-indigo-600">
                Tài liệu (PDF / PowerPoint)
              </p>
              <MaterialsPanel sessionId={session.id} />
            </div>
          )}

          {subPanel === "assignments" && (
            <div className="mt-4 rounded-2xl border border-amber-100 bg-amber-50/50 p-4">
              <p className="mb-1 text-xs font-bold uppercase tracking-wide text-amber-600">
                Danh sách bài tập
              </p>
              <AssignmentsPanel sessionId={session.id} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   Main page
═══════════════════════════════════════════ */
export default function CourseDetailPage() {
  const params = useParams();
  const courseId = typeof params.courseId === "string" ? params.courseId : "";

  const [course, setCourse] = useState<Course | null>(null);
  const [sessions, setSessions] = useState<CourseSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [courseData, sessionData] = await Promise.all([
          courseService.getById(courseId),
          sessionService.listByCourse(courseId),
        ]);
        if (!cancelled) {
          setCourse(courseData);
          setSessions(sessionData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Không thể tải thông tin khóa học.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [courseId]);

  const levelLabel = course ? (LEVEL_LABELS[course.level] ?? course.level) : "";
  const levelColor = course ? (LEVEL_COLORS[course.level] ?? "bg-slate-50 text-slate-600 border-slate-200") : "";
  const completedCount = sessions.filter((s) => s.status === "completed").length;

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={course?.title ?? "Chi tiết khóa học"}
      subtitle={course?.short_description ?? "Thông tin và lịch học chi tiết"}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      {/* Back link */}
      <div className="mb-5">
        <Link
          href="/dashboard/student/my-courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-blue-600"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Khóa học của tôi
        </Link>
      </div>

      {loading && <PageSkeleton />}

      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
          <svg className="mb-3 h-10 w-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          <p className="text-sm font-semibold text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && course && (
        <div className="space-y-6 animate-fade-in">

          {/* ── Hero ── */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative h-56 w-full bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700">
              {course.thumbnail_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={course.thumbnail_url} alt={course.title}
                  className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <span className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold ${levelColor} mb-2`}>
                      {levelLabel}
                    </span>
                    <h1 className="text-xl font-extrabold leading-tight text-white sm:text-2xl">
                      {course.title}
                    </h1>
                  </div>
                  {course.price !== undefined && (
                    <span className="shrink-0 text-lg font-extrabold text-white drop-shadow">
                      {course.price === 0 ? "Miễn phí" : `${course.price.toLocaleString("vi-VN")}₫`}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-600">
              {course.language && (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />
                  </svg>
                  {course.language}
                </span>
              )}
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
                </svg>
                {sessions.length} buổi học
              </span>
              {sessions.length > 0 && (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {completedCount}/{sessions.length} hoàn thành
                </span>
              )}
            </div>
          </section>

          {/* ── Description ── */}
          {course.description && (
            <section className="soft-card p-6">
              <h2 className="mb-3 text-base font-bold text-slate-900">Mô tả khóa học</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {course.description}
              </p>
            </section>
          )}

          {/* ── Sessions ── */}
          <section className="soft-card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Danh sách buổi học</h2>
              {sessions.length > 0 && (
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                  {sessions.length} buổi
                </span>
              )}
            </div>

            {sessions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
                <svg className="mx-auto mb-3 h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
                </svg>
                <p className="text-sm text-slate-500">Chưa có buổi học nào được lên lịch.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map((session) => (
                  <SessionRow
                    key={session.id}
                    session={session}
                  />
                ))}
              </div>
            )}
          </section>

          {/* ── Progress bar ── */}
          {sessions.length > 0 && (
            <section className="soft-card p-6">
              <div className="mb-2 flex items-center justify-between text-sm font-semibold text-slate-700">
                <span>Tiến độ hoàn thành</span>
                <span className="text-blue-600">
                  {Math.round((completedCount / sessions.length) * 100)}%
                </span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-700"
                  style={{ width: `${(completedCount / sessions.length) * 100}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {completedCount} / {sessions.length} buổi học đã hoàn thành
              </p>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
