"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getSessionLabel } from "@/components/teacher/session-display";
import { getApiErrorMessage } from "@/src/lib/api-error";
import { assignmentService } from "@/src/services/assignment.service";
import { sessionService } from "@/src/services/session.service";
import type { SessionAssignment } from "@/src/types/assignment.type";
import type { CourseSession } from "@/src/types/session.type";
import AssignmentFormModal from "./assignment/AssignmentFormModal";
import CollapsibleSection from "./assignment/CollapsibleSection";
import PartsPanel from "./assignment/PartsPanel";
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  getAssignmentTypeLabel,
} from "./assignment/shared";

type AssignmentManagementViewProps = {
  courseId: string;
  sessionId: string;
};

type Toast = {
  message: string;
  type: "success" | "error";
};

const STATUS_BADGE: Record<string, string> = {
  draft: "bg-slate-100 text-slate-600 border-slate-200",
  published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  closed: "bg-amber-50 text-amber-700 border-amber-200",
  archived: "bg-slate-100 text-slate-500 border-slate-200",
};

const STATUS_LABEL: Record<string, string> = {
  draft: "Bản nháp",
  published: "Đã xuất bản",
  closed: "Đã đóng",
  archived: "Lưu trữ",
};

export default function AssignmentManagementView({
  courseId,
  sessionId,
}: AssignmentManagementViewProps) {
  const [session, setSession] = useState<CourseSession | null>(null);
  const [assignment, setAssignment] = useState<SessionAssignment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [assignmentExpanded, setAssignmentExpanded] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const notify = useCallback((message: string, type: "success" | "error") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4000);
  }, []);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const [sessions, assignments] = await Promise.all([
        sessionService.listByCourse(courseId),
        assignmentService.listBySession(sessionId),
      ]);

      const currentSession = sessions.find((item) => item.id === sessionId) ?? null;
      setSession(currentSession);
      setAssignment(assignments[0] ?? null);
    } catch {
      setError("Không thể tải thông tin buổi học hoặc đề thi.");
    } finally {
      setIsLoading(false);
    }
  }, [courseId, sessionId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePublish = async () => {
    if (!assignment) return;

    const confirmed = window.confirm(
      "Xuất bản đề thi? Học viên sẽ có thể làm bài sau khi xuất bản."
    );
    if (!confirmed) return;

    setIsPublishing(true);
    try {
      const updated = await assignmentService.publish(assignment.id);
      setAssignment(updated);
      notify("Đã xuất bản đề thi thành công.", "success");
    } catch (err) {
      notify(getApiErrorMessage(err, "Không thể xuất bản đề thi."), "error");
    } finally {
      setIsPublishing(false);
    }
  };

  const isPublished = assignment?.is_published || assignment?.status === "published";

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-48 animate-pulse rounded-xl bg-slate-200" />
        <div className="soft-card h-40 animate-pulse rounded-2xl border border-slate-200" />
        <div className="soft-card h-64 animate-pulse rounded-2xl border border-slate-200" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Link
          href={`/dashboard/teacher/courses/${courseId}`}
          className={BTN_SECONDARY}
        >
          ← Quay lại buổi học
        </Link>
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast ? (
        <div
          className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
          role="status"
        >
          {toast.message}
        </div>
      ) : null}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link
            href={`/dashboard/teacher/courses/${courseId}`}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
          >
            ← Quay lại buổi học
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Assignment Management</h1>
          {session ? (
            <p className="mt-1 text-sm text-slate-600">{getSessionLabel(session)}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {assignment ? (
            <>
              <button type="button" className={BTN_SECONDARY} onClick={() => setFormOpen(true)}>
                Edit Assignment
              </button>
              {!isPublished ? (
                <button
                  type="button"
                  className={BTN_PRIMARY}
                  onClick={handlePublish}
                  disabled={isPublishing}
                >
                  {isPublishing ? "Đang xuất bản..." : "Publish Assignment"}
                </button>
              ) : null}
            </>
          ) : (
            <button type="button" className={BTN_PRIMARY} onClick={() => setFormOpen(true)}>
              Create Assignment
            </button>
          )}
        </div>
      </div>

      {!assignment ? (
        <div className="soft-card rounded-2xl border border-dashed border-slate-300 p-12 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-slate-900">Chưa có đề thi TOEIC</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Tạo Assignment mới để bắt đầu xây dựng cấu trúc Part → Question Group → Question →
            Options.
          </p>
          <button
            type="button"
            className={`${BTN_PRIMARY} mt-6`}
            onClick={() => setFormOpen(true)}
          >
            Create Assignment
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <CollapsibleSection
            level={0}
            title={assignment.title}
            subtitle={assignment.description || "Không có mô tả"}
            expanded={assignmentExpanded}
            onToggle={() => setAssignmentExpanded((value) => !value)}
            badge={
              <>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[assignment.status] ?? STATUS_BADGE.draft}`}
                >
                  {STATUS_LABEL[assignment.status] ?? assignment.status}
                </span>
                <span className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {getAssignmentTypeLabel(assignment.assignment_type)}
                </span>
              </>
            }
          >
            <div className="mb-4 grid gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Title</p>
                <p className="mt-1 text-sm font-semibold text-slate-900">{assignment.title}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Type</p>
                <p className="mt-1 text-sm text-slate-800">
                  {getAssignmentTypeLabel(assignment.assignment_type)}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Trạng thái
                </p>
                <p className="mt-1 text-sm text-slate-800">
                  {isPublished ? "Đã xuất bản" : "Đang soạn thảo"}
                </p>
              </div>
              {assignment.description ? (
                <div className="sm:col-span-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Description
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{assignment.description}</p>
                </div>
              ) : null}
            </div>

            <PartsPanel assignmentId={assignment.id} onNotify={notify} />
          </CollapsibleSection>
        </div>
      )}

      <AssignmentFormModal
        open={formOpen}
        assignment={assignment}
        sessionId={sessionId}
        onClose={() => setFormOpen(false)}
        onSuccess={(result) => {
          setAssignment(result);
          notify(assignment ? "Đã cập nhật Assignment." : "Đã tạo Assignment.", "success");
        }}
      />
    </div>
  );
}
