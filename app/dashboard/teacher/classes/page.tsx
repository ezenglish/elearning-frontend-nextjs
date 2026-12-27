"use client";

import { Plus, Users } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { classService } from "@/services/class";
import { ClassItem } from "@/types/class";
import CreateClassModal from "@/components/teacher/CreateClassModal";

export default function TeacherClassesPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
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
      title="Quản lý lớp học"
      subtitle="Danh sách các lớp bạn đang phụ trách giảng dạy."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="flex justify-end mb-6">
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="ui-btn ui-btn-primary"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
          Tạo lớp mới
        </button>
      </div>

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
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => {
            // Backend maps `class_id` to `class_id` but frontend expects `id`
            // Let's handle both `id` and `class_id` safely
            const classId = cls.id || (cls as any).classId || (cls as any).class_id;
            const className = cls.name || (cls as any).className || (cls as any).class_name;
            const studentCount = cls._count?.students || (cls as any).students || (cls as any).class_students?.length || 0;
            const courseName = cls.course?.name || (cls as any).course || (cls as any).courses?.title;

            return (
              <div key={classId} className="soft-card flex flex-col p-5">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h2 className="font-bold text-slate-900 line-clamp-2">{className}</h2>
                  <StatusBadge status={cls.status} />
                </div>
                
                <div className="flex items-center gap-4 mt-auto pt-4 border-t border-border">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Users className="h-4 w-4" aria-hidden="true" />
                    <span className="text-sm font-medium">{studentCount} học viên</span>
                  </div>
                  {courseName && (
                    <span className="ml-auto text-right text-sm text-slate-600">
                      {courseName}
                    </span>
                  )}
                </div>

                <Link
                  href={`/dashboard/teacher/classes/${classId}`}
                  className="ui-btn ui-btn-outline mt-6 w-full"
                >
                  Quản lý lớp
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
