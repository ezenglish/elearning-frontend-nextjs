"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { getSessionLabel } from "@/components/teacher/session-display";
import { getApiErrorMessage } from "@/lib/api-error";
import { assignmentService } from "@/services/assignment.service";
import { sessionService } from "@/services/session.service";
import type { SessionAssignment } from "@/types/assignment.type";
import type { CourseSession } from "@/types/session.type";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { addNotification } from "@/lib/notifications";
import { notify } from "@/lib/notify";
import AssignmentFormModal from "./assignment/AssignmentFormModal";
import CollapsibleSection from "./assignment/CollapsibleSection";
import PartsPanel from "./assignment/PartsPanel";
import {
  BTN_DANGER,
  BTN_GHOST,
  BTN_PRIMARY,
  BTN_SECONDARY,
  getAssignmentTypeLabel,
} from "./assignment/shared";

type AssignmentManagementViewProps = {
  courseId: string;
  sessionId: string;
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
  const [assignments, setAssignments] = useState<SessionAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // expanded state keyed by assignment id
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});

  // Modal state
  const [formOpen, setFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] =
    useState<SessionAssignment | null>(null);

  // Per-assignment publishing state
  const [publishingId, setPublishingId] = useState<string | null>(null);

  // Per-assignment deleting state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const confirm = useConfirm();
  const assignmentsHref = `/dashboard/teacher/courses/${courseId}/sessions/${sessionId}/assignments`;

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const [sessions, loaded] = await Promise.all([
        sessionService.listByCourse(courseId),
        assignmentService.listBySession(sessionId),
      ]);

      const currentSession = sessions.find((item) => item.id === sessionId) ?? null;
      setSession(currentSession);
      setAssignments(loaded);

      // Default all assignments expanded
      setExpandedMap((prev) => {
        const next = { ...prev };
        for (const a of loaded) {
          if (next[a.id] === undefined) next[a.id] = true;
        }
        return next;
      });
    } catch {
      setError("Không thể tải thông tin buổi học hoặc bài tập.");
    } finally {
      setIsLoading(false);
    }
  }, [courseId, sessionId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleExpanded = (id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const openCreate = () => {
    setEditingAssignment(null);
    setFormOpen(true);
  };

  const openEdit = (assignment: SessionAssignment) => {
    setEditingAssignment(assignment);
    setFormOpen(true);
  };

  const handleFormSuccess = (result: SessionAssignment) => {
    if (editingAssignment) {
      // Update existing
      setAssignments((prev) =>
        prev.map((a) => (a.id === result.id ? result : a))
      );
      notify.success("Đã cập nhật bài tập.");
      addNotification({
        category: "assignment",
        title: "Cập nhật bài tập",
        message: `Bài tập "${result.title}" vừa được cập nhật.`,
        href: assignmentsHref,
      });
    } else {
      // Add new
      setAssignments((prev) => [...prev, result]);
      setExpandedMap((prev) => ({ ...prev, [result.id]: true }));
      notify.success("Đã tạo bài tập mới.");
      addNotification({
        category: "assignment",
        title: "Bài tập mới",
        message: `Bài tập "${result.title}" đã được tạo cho buổi học.`,
        href: assignmentsHref,
      });
    }
  };

  const handlePublish = async (assignment: SessionAssignment) => {
    const confirmed = await confirm({
      title: "Xuất bản bài tập?",
      description: `Học viên sẽ có thể làm bài tập "${assignment.title}" sau khi xuất bản.`,
      confirmLabel: "Xuất bản",
      cancelLabel: "Hủy",
      variant: "primary",
    });
    if (!confirmed) return;

    setPublishingId(assignment.id);
    try {
      const updated = await assignmentService.publish(assignment.id);
      setAssignments((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      );
      notify.success("Đã xuất bản bài tập thành công.");
      addNotification({
        category: "assignment",
        title: "Đã xuất bản bài tập",
        message: `Bài tập "${assignment.title}" đã được xuất bản và sẵn sàng cho học viên.`,
        href: assignmentsHref,
      });
    } catch (err) {
      notify.error(getApiErrorMessage(err, "Không thể xuất bản bài tập."));
    } finally {
      setPublishingId(null);
    }
  };

  const handleDelete = async (assignment: SessionAssignment) => {
    const confirmed = await confirm({
      title: "Xóa bài tập?",
      description: `Xóa bài tập "${assignment.title}"? Thao tác này không thể hoàn tác.`,
      confirmLabel: "Xóa bài tập",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    setDeletingId(assignment.id);
    try {
      await assignmentService.delete(assignment.id);
      setAssignments((prev) => prev.filter((a) => a.id !== assignment.id));
      notify.success("Đã xóa bài tập.");
      addNotification({
        category: "assignment",
        title: "Đã xóa bài tập",
        message: `Bài tập "${assignment.title}" đã được xóa khỏi buổi học.`,
        href: assignmentsHref,
      });
    } catch (err) {
      notify.error(getApiErrorMessage(err, "Không thể xóa bài tập."));
    } finally {
      setDeletingId(null);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────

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
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => loadData()}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link
            href={`/dashboard/teacher/courses/${courseId}`}
            className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-blue-700"
          >
            ← Quay lại buổi học
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý bài tập</h1>
          {session ? (
            <p className="mt-1 text-sm text-slate-600">{getSessionLabel(session)}</p>
          ) : null}
        </div>

        <button type="button" className={BTN_PRIMARY} onClick={openCreate}>
          + Tạo bài tập mới
        </button>
      </div>

      {/* Empty state */}
      {assignments.length === 0 ? (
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
          <h2 className="text-lg font-semibold text-slate-900">Chưa có bài tập nào</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Tạo bài tập đầu tiên để bắt đầu xây dựng cấu trúc Part → Question Group → Question →
            Options.
          </p>
          <button
            type="button"
            className={`${BTN_PRIMARY} mt-6`}
            onClick={openCreate}
          >
            + Tạo bài tập mới
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((assignment) => {
            const isPublished =
              assignment.is_published || assignment.status === "published";
            const isPublishing = publishingId === assignment.id;
            const isDeleting = deletingId === assignment.id;

            return (
              <CollapsibleSection
                key={assignment.id}
                level={0}
                title={assignment.title}
                subtitle={assignment.description || "Không có mô tả"}
                expanded={expandedMap[assignment.id] ?? true}
                onToggle={() => toggleExpanded(assignment.id)}
                badge={
                  <>
                    <Badge
                      variant="outline"
                      className={`font-medium border ${STATUS_BADGE[assignment.status] ?? STATUS_BADGE.draft}`}
                    >
                      {STATUS_LABEL[assignment.status] ?? assignment.status}
                    </Badge>
                    <Badge variant="outline" className="font-medium border border-blue-100 bg-blue-50 text-blue-700">
                      {getAssignmentTypeLabel(assignment.assignment_type)}
                    </Badge>
                  </>
                }
                actions={
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2.5 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-700"
                      onClick={() => openEdit(assignment)}
                    >
                      Sửa
                    </Button>
                    {!isPublished ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 px-2.5 text-xs font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-700"
                        onClick={() => handlePublish(assignment)}
                        disabled={isPublishing}
                      >
                        {isPublishing ? "Đang xuất bản..." : "Xuất bản"}
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="h-7 px-2.5 text-xs font-semibold"
                      onClick={() => handleDelete(assignment)}
                      disabled={isDeleting}
                    >
                      {isDeleting ? "Đang xóa..." : "Xóa"}
                    </Button>
                  </>
                }
              >
                <div className="mb-4 grid gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Tiêu đề</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">{assignment.title}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Loại</p>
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
                        Mô tả
                      </p>
                      <p className="mt-1 text-sm text-slate-700">{assignment.description}</p>
                    </div>
                  ) : null}
                </div>

                <PartsPanel assignmentId={assignment.id} />
              </CollapsibleSection>
            );
          })}
        </div>
      )}

      <AssignmentFormModal
        open={formOpen}
        assignment={editingAssignment}
        sessionId={sessionId}
        onClose={() => setFormOpen(false)}
        onSuccess={(result) => {
          handleFormSuccess(result);
        }}
      />
    </div>
  );
}
