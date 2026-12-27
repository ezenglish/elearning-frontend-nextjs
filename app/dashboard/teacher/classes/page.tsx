"use client";

import { Plus } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TEACHER_ROUTES } from "@/constants/routes";
import { getApiErrorMessage } from "@/lib/api-error";
import { classService } from "@/services/class";
import { TeacherClass } from "@/types/class";
import CreateClassModal from "@/components/teacher/CreateClassModal";

export default function TeacherClassesPage() {
  const [classes, setClasses] = useState<TeacherClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const fetchClasses = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");
      const data = await classService.getTeacherClasses();
      setClasses(data);
    } catch (error) {
      console.error("Failed to fetch classes", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải danh sách lớp học. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Lớp học"
      subtitle="Các lớp bạn đang phụ trách."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      actions={
        <button type="button" onClick={() => setIsCreateModalOpen(true)} className="ui-btn ui-btn-primary">
          <Plus className="h-5 w-5" aria-hidden="true" />
          Tạo lớp mới
        </button>
      }
    >

      <CreateClassModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={fetchClasses}
      />

      {loading ? (
        <div role="status" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <span className="sr-only">Đang tải danh sách lớp...</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={fetchClasses} />
      ) : classes.length === 0 ? (
        <div className="soft-card px-6 py-14 text-center">
          <p className="font-bold text-slate-900">Bạn chưa có lớp học nào</p>
          <p className="mt-1 text-slate-600">Bấm Tạo lớp mới để thêm lớp đầu tiên.</p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
          {classes.map((cls) => (
            <li key={cls.classId} className="soft-card flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 break-words text-lg font-bold text-slate-900">{cls.className}</h2>
                <StatusBadge status={cls.status.toUpperCase() === "ACTIVE" ? "open" : cls.status} />
              </div>
              <p className="mt-1 text-sm text-slate-600">{cls.course ?? "Chưa gắn khóa học"}</p>
              <dl className="mb-5 mt-4 flex gap-8">
                <div>
                  <dt className="text-sm text-slate-600">Học viên</dt>
                  <dd className="text-xl font-bold text-slate-900">{cls.students}</dd>
                </div>
                {/* Missing until the backend is restarted on the new version. */}
                {cls.totalSessions !== undefined ? (
                  <div>
                    <dt className="text-sm text-slate-600">Đã dạy</dt>
                    <dd className="text-xl font-bold text-slate-900">
                      {cls.totalSessions ? `${cls.completedSessions}/${cls.totalSessions}` : "Chưa có lịch"}
                    </dd>
                  </div>
                ) : null}
              </dl>
              <Link href={TEACHER_ROUTES.CLASS(cls.classId)} className="ui-btn ui-btn-outline ui-btn-sm mt-auto self-start">
                Quản lý lớp
              </Link>
            </li>
          ))}
        </ul>
      )}
    </DashboardLayout>
  );
}
