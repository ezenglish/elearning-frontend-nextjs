"use client";

import { Plus } from "lucide-react";
import DashboardLayout from "@/components/dashboard/Layout";
import SearchField from "@/components/dashboard/SearchField";
import { Skeleton } from "@/components/ui/skeleton";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import ErrorState from "@/components/dashboard/ErrorState";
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

export default function CourseSessionsView({ courseId }: CourseSessionsViewProps) {
  const [course, setCourse] = useState<Course | null>(null);
  const [sessions, setSessions] = useState<CourseSession[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isReordering, setIsReordering] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [materialsSession, setMaterialsSession] = useState<CourseSession | null>(null);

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

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title={course?.title ?? "Nội dung khóa học"}
      subtitle={course ? `${formatLevel(course.level)}, ${sessions.length} buổi học` : undefined}
      back={{ label: "Nội dung khóa học", href: "/dashboard/teacher/courses" }}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      actions={
        <button type="button" onClick={() => setShowCreateForm(true)} disabled={!course} className="ui-btn ui-btn-primary">
          <Plus className="h-5 w-5" aria-hidden="true" />
          Thêm buổi học
        </button>
      }
    >
      {isLoading ? (
        <div role="status" className="space-y-4">
          <span className="sr-only">Đang tải buổi học...</span>
          <Skeleton className="h-12 max-w-md rounded-xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadData()} />
      ) : (
        <div className="space-y-4">
          <SearchField label="Tìm buổi học" value={search} onChange={setSearch} className="max-w-md" />
          {filteredSessions.length === 0 ? (
            <div className="soft-card px-6 py-12 text-center">
              <p className="font-bold text-slate-900">
                {isSearchActive ? "Không tìm thấy buổi học phù hợp" : "Khóa học chưa có buổi học nào"}
              </p>
              <p className="mt-1 text-slate-600">
                {isSearchActive ? "Hãy thử từ khóa khác." : "Bấm Thêm buổi học để tạo buổi đầu tiên."}
              </p>
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-600" aria-live="polite">
                {isSearchActive
                  ? "Xóa từ khóa tìm kiếm để đổi thứ tự buổi học."
                  : isReordering
                    ? "Đang lưu thứ tự..."
                    : "Kéo tay cầm bên trái để đổi thứ tự."}
              </p>
              <SortableSessionList
                courseId={courseId}
                sessions={filteredSessions}
                sortable={!isSearchActive}
                onManageMaterials={setMaterialsSession}
                onDeleted={() => loadData({ silent: true })}
                onEdited={handleSessionEdited}
                onReorder={handleReorder}
              />
            </>
          )}
        </div>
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
    </DashboardLayout>
  );
}
