"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { classService } from "@/services/class";
import { ClassItem } from "@/types/class";
import CreateClassModal from "@/components/teacher/CreateClassModal";

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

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
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
        >
          <PlusIcon />
          Tạo lớp mới
        </button>
      </div>

      <CreateClassModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={fetchClasses}
      />

      {loading ? (
        <div className="text-center py-12 text-slate-500">Đang tải danh sách lớp...</div>
      ) : loadError ? (
        <div
          role="alert"
          className="mx-auto flex max-w-2xl flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={fetchClasses}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      ) : classes.length === 0 ? (
        <div className="text-center py-12 text-slate-500">Bạn chưa có lớp học nào.</div>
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
              <div key={classId || Math.random().toString()} className="soft-card p-6 flex flex-col">
                <div className="mb-4">
                  <h3 className="font-bold text-slate-900 line-clamp-1">{className}</h3>
                  <p className="text-xs text-slate-400 mt-1">Trạng thái: <span className="font-medium text-slate-700">{cls.status}</span></p>
                </div>
                
                <div className="flex items-center gap-4 mt-auto pt-4 border-t border-slate-50">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <UsersIcon />
                    <span className="text-sm font-medium">{studentCount} học viên</span>
                  </div>
                  {courseName && (
                    <span className="ml-auto rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-blue-600 uppercase">
                      {courseName}
                    </span>
                  )}
                </div>

                <Link
                  href={`/dashboard/teacher/classes/${classId}`}
                  className="mt-6 block w-full rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700"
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
