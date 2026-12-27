"use client";

import ErrorState from "@/components/dashboard/ErrorState";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import FullscreenModal from "@/components/ui/FullscreenModal";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getSessionLabel } from "@/components/teacher/session-display";
import { getApiErrorMessage } from "@/lib/api-error";
import { assignmentService } from "@/services/assignment.service";
import type { AssignmentStatus, SessionAssignment } from "@/types/assignment.type";
import type { CourseSession } from "@/types/session.type";

type SessionAssignmentsPanelProps = {
  session: CourseSession | null;
  courseId?: string;
  open: boolean;
  onClose: () => void;
};

const STATUS_LABELS: Record<AssignmentStatus, string> = {
  draft: "Bản nháp",
  published: "Đã xuất bản",
  closed: "Đã đóng",
  archived: "Lưu trữ",
};

const STATUS_STYLES: Record<AssignmentStatus, string> = {
  draft: "bg-slate-100 text-slate-600 border-slate-200",
  published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  closed: "bg-amber-50 text-amber-700 border-amber-200",
  archived: "bg-slate-100 text-slate-500 border-slate-200",
};

function formatDeadline(value?: string): string {
  if (!value) return "Chưa có deadline";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SessionAssignmentsPanel({
  session,
  courseId,
  open,
  onClose,
}: SessionAssignmentsPanelProps) {
  const [assignments, setAssignments] = useState<SessionAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const loadAssignments = useCallback(async () => {
    if (!session) return;

    setIsLoading(true);
    setError("");

    try {
      const data = await assignmentService.listBySession(session.id);
      setAssignments(data);
    } catch (err) {
      console.error("Failed to load session assignments", err);
      setError(
        getApiErrorMessage(err, "Không thể tải danh sách bài tập. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!open || !session) return;
    loadAssignments();
  }, [open, session, loadAssignments]);

  const isPanelOpen = open && Boolean(session);
  useFullscreenModal({ open: isPanelOpen, onRequestClose: onClose });

  if (!isPanelOpen || !session) return null;

  return (
    <FullscreenModal
      title="Quản lý bài tập"
      subtitle={getSessionLabel(session)}
      icon={<ClipboardList className="h-5 w-5" aria-hidden="true" />}
      onClose={onClose}
    >
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
            {courseId ? (
              <div className="mb-4 flex justify-end">
                <Link
                  href={`/dashboard/teacher/courses/${courseId}/sessions/${session.id}/assignments`}
                  className="ui-btn ui-btn-primary"
                  onClick={onClose}
                >
                  Quản lý đề thi
                </Link>
              </div>
            ) : null}

            {error ? (
              <ErrorState message={error} onRetry={() => loadAssignments()} />
            ) : null}

            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }, (_, i) => (
                  <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : assignments.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
                Chưa có bài tập nào cho buổi học này.
              </p>
            ) : (
              <ul className="space-y-3">
                {assignments.map((assignment) => (
                  <li
                    key={assignment.id}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-slate-900">
                          {assignment.title}
                        </p>
                        {assignment.description ? (
                          <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                            {assignment.description}
                          </p>
                        ) : null}
                        <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-500">
                          <span>Deadline: {formatDeadline(assignment.deadline)}</span>
                          {assignment.time_limit ? (
                            <span>Thời gian: {assignment.time_limit} phút</span>
                          ) : null}
                          {assignment.question_count != null ? (
                            <span>{assignment.question_count} câu hỏi</span>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[assignment.status]}`}
                        >
                          {STATUS_LABELS[assignment.status]}
                        </span>
                        <Link
                          href={`/homework/${assignment.id}`}
                          className="ui-btn ui-btn-outline ui-btn-sm"
                        >
                          Xem
                        </Link>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-3xl items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={onClose}
              className="ui-btn ui-btn-outline"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </FullscreenModal>
  );
}
