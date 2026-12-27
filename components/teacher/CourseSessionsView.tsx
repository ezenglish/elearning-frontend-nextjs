"use client";

import { Search } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import SortableSessionList from "@/components/teacher/SortableSessionList";
import SessionCreateForm from "@/components/teacher/SessionCreateForm";
import SessionMaterialsPanel from "@/components/teacher/SessionMaterialsPanel";
import { applySessionOrder } from "@/components/teacher/session-display";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { courseService } from "@/services/course.service";
import { sessionService } from "@/services/session.service";
import type { Course } from "@/types/course.type";
import type { CourseSession } from "@/types/session.type";

type CourseSessionsViewProps = {
  courseId: string;
};

function formatLevel(level: Course["level"]): string {
  const labels: Record<Course["level"], string> = {
    beginner: "Cơ bản",
    intermediate: "Trung cấp",
    advanced: "Nâng cao",
  };
  return labels[level] ?? level;
}

function formatPrice(value: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(value);
}

export default function CourseSessionsView({ courseId }: CourseSessionsViewProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [sessions, setSessions] = useState<CourseSession[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isReordering, setIsReordering] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [materialsSession, setMaterialsSession] = useState<CourseSession | null>(null);
  const router = useRouter();

  const handleManageAssignments = (session: CourseSession) => {
    router.push(
      `/dashboard/teacher/courses/${courseId}/sessions/${session.id}/assignments`
    );
  };

  /** Optimistic update: replace the edited session in local state without refetch */
  const handleSessionEdited = (updated: CourseSession) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s))
    );
  };

  const loadData = useCallback(async (options?: { silent?: boolean }) => {
    if (!options?.silent) {
      setIsLoading(true);
    }
    setError("");

    try {
      const [courseData, sessionData] = await Promise.all([
        courseService.getById(courseId),
        sessionService.listByCourse(courseId),
      ]);
      setCourse(courseData);
      setSessions(applySessionOrder(sessionData));
    } catch {
      if (!options?.silent) {
        setError("Không thể tải thông tin khóa học hoặc danh sách buổi học.");
      }
    } finally {
      if (!options?.silent) {
        setIsLoading(false);
      }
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
        String(session.session_number),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(keyword);
    });
  }, [sessions, search]);

  const handleReorder = async (reordered: CourseSession[]) => {
    const previous = sessions;
    const nextSessions = applySessionOrder(reordered);
    const payload = nextSessions.map((session, index) => ({
      sessionId: session.id,
      orderIndex: index + 1,
    }));

    setSessions(nextSessions);
    setIsReordering(true);

    try {
      await sessionService.reorder(courseId, payload);
      notify.success("Sắp xếp lại buổi học thành công.");
    } catch (error) {
      setSessions(previous);
      notify.error(
        getApiErrorMessage(
          error,
          "Không thể sắp xếp lại buổi học. Vui lòng thử lại."
        )
      );
    } finally {
      setIsReordering(false);
    }
  };

  const isSearchActive = search.trim().length > 0;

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
          href="/dashboard/teacher/courses"
          className="ui-btn ui-btn-outline"
        >
          Quay lại
        </Link>
        <ErrorState message={error} onRetry={() => loadData()} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/teacher/courses"
            className="ui-btn ui-btn-outline"
          >
            Quay lại
          </Link>
          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="ui-btn ui-btn-primary"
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
            className="ui-field pl-10 pr-4"
          />
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
        </div>
      </div>

      {course ? (
        <div className="soft-card rounded-2xl border border-slate-200 p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-slate-900">{course.title}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {course.short_description || course.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
                <span>
                  <span className="text-slate-500">Trình độ:</span>{" "}
                  <span className="font-medium text-slate-900">{formatLevel(course.level)}</span>
                </span>
                <span>
                  <span className="text-slate-500">Ngôn ngữ:</span>{" "}
                  <span className="font-medium text-slate-900">{course.language}</span>
                </span>
                <span>
                  <span className="text-slate-500">Giá:</span>{" "}
                  <span className="font-medium text-slate-900">{formatPrice(course.price)}</span>
                </span>
                <span>
                  <span className="text-slate-500">Tổng buổi học:</span>{" "}
                  <span className="font-medium text-slate-900">{sessions.length}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {isSearchActive ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Đang lọc kết quả — tắt tìm kiếm để kéo thả sắp xếp thứ tự buổi học.
        </p>
      ) : null}

      {filteredSessions.length === 0 ? (
        <div className="soft-card rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-sm text-slate-600">
            {isSearchActive
              ? "Không tìm thấy buổi học phù hợp."
              : "Chưa có buổi học nào. Hãy thêm buổi học đầu tiên."}
          </p>
        </div>
      ) : (
        <SortableSessionList
          courseId={courseId}
          sessions={filteredSessions}
          sortable={!isSearchActive}
          isSaving={isReordering}
          onManageMaterials={setMaterialsSession}
          onManageAssignments={handleManageAssignments}
          onDeleted={() => loadData({ silent: true })}
          onEdited={handleSessionEdited}
          onReorder={handleReorder}
        />
      )}

      <SessionCreateForm
        courseId={courseId}
        open={showCreateForm}
        onClose={() => setShowCreateForm(false)}
        onSuccess={() => loadData({ silent: true })}
      />

      <SessionMaterialsPanel
        session={materialsSession}
        open={materialsSession !== null}
        onClose={() => setMaterialsSession(null)}
        onUpdated={() => loadData({ silent: true })}
      />
    </div>
  );
}
