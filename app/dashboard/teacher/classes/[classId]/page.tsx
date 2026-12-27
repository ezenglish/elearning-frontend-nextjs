"use client";

import { ArrowLeft, BookOpen, Plus, Trash2 } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { classService } from "@/services/class";
import { ClassDetails, StudentInClass } from "@/types/class";
import AddStudentModal from "@/components/teacher/AddStudentModal";
import ClassSessionsView from "@/components/teacher/ClassSessionsView";

export default function ClassDetailsPage() {
  const params = useParams();
  const classId = params.classId as string;
  const confirm = useConfirm();
  
  const [activeTab, setActiveTab] = useState<"students" | "content" | "sessions">("students");
  const [classData, setClassData] = useState<ClassDetails | null>(null);
  const [students, setStudents] = useState<StudentInClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoadError("");
      const [cls, stus] = await Promise.all([
        classService.getClassDetails(classId),
        classService.getClassStudents(classId)
      ]);
      setClassData(cls);
      setStudents(stus);
    } catch (error) {
      console.error("Failed to fetch class details", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải thông tin lớp học. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (classId) {
      fetchData();
    }
  }, [classId]);

  const handleStudentAdded = () => {
    fetchData(); // Refresh list
  };

  const handleRemoveStudent = async (studentId: string) => {
    const confirmed = await confirm({
      title: "Xóa học viên khỏi lớp?",
      description:
        "Bạn có chắc chắn muốn xóa học viên này khỏi lớp? Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa học viên",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await classService.removeStudent(classId, studentId);
      setStudents(students.filter(s => s.userId !== studentId));
      notify.success("Đã xóa học viên khỏi lớp.");
      // Reload students to be safe
      const updatedStudents = await classService.getClassStudents(classId);
      setStudents(updatedStudents);
    } catch (error) {
      console.error("Failed to remove student", error);
      notify.error(
        getApiErrorMessage(error, "Xóa học viên thất bại. Vui lòng thử lại.")
      );
    }
  };

  if (loading) {
    return (
      <DashboardLayout
        requiredRole="teacher"
        roleLabel="Giảng viên"
        title="Lớp học"
        sidebarItems={TEACHER_SIDEBAR_ITEMS}
      >
        <div role="status" className="space-y-4">
          <span className="sr-only">Đang tải thông tin lớp...</span>
          <Skeleton className="h-12 rounded-xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </DashboardLayout>
    );
  }

  if (!classData) {
    return (
      <DashboardLayout
        requiredRole="teacher"
        roleLabel="Giảng viên"
        title="Không tìm thấy"
        sidebarItems={TEACHER_SIDEBAR_ITEMS}
      >
        <div className="mx-auto max-w-xl">
          {loadError ? (
            <ErrorState message={loadError} onRetry={() => {
                  setLoading(true);
                  fetchData();
                }} />
          ) : (
            <p className="text-center text-slate-500">Không tìm thấy thông tin lớp học.</p>
          )}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title={classData.className}
      subtitle="Quản lý học viên, buổi học và nội dung của lớp."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <Link
        href="/dashboard/teacher/classes"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Danh sách lớp
      </Link>

      <div role="tablist" aria-label="Nội dung lớp học" className="mb-6 flex gap-6 overflow-x-auto border-b border-border">
        {(
          [
            ["students", "Học viên"],
            ["sessions", "Buổi học"],
            ["content", "Nội dung khóa học"],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`min-h-11 shrink-0 border-b-2 text-sm font-semibold transition-colors ${
              activeTab === tab
                ? "border-primary text-primary-hover"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "students" && (
        <section className="soft-card p-5 sm:p-6">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Học viên ({students.length})</h2>
              <p className="text-sm text-slate-500">Quản lý và theo dõi tiến độ của học viên trong lớp.</p>
            </div>
            <button 
              onClick={() => setIsAddStudentModalOpen(true)}
              className="ui-btn ui-btn-primary"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Thêm học viên
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-sm text-slate-600">
                <tr>
                  <th className="px-4 py-3 rounded-tl-xl font-semibold">Học viên</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Chuyên cần</th>
                  <th className="px-4 py-3 rounded-tr-xl font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  // Handle both nested `user` object and flattened backend response
                  const studentId = student.userId || student.user?.id || student.id;
                  const fullName = student.user?.fullName || (student as any).fullName || "Chưa có tên";
                  const email = student.user?.email || (student as any).email || "";
                  const avatar = student.user?.avatar || (student as any).avatar;
                  
                  return (
                    <tr key={studentId} className="border-b border-border hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-4 font-medium text-slate-900">
                        <div className="flex items-center gap-3">
                          {avatar ? (
                            <img src={avatar} alt="" className="w-8 h-8 rounded-full" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-medium">
                              {fullName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          {fullName}
                        </div>
                      </td>
                      <td className="px-4 py-4">{email}</td>
                      <td className="px-4 py-4">{student.markedSessions ? `${student.attendedSessions}/${student.markedSessions} buổi` : "-"}</td>
                      <td className="px-4 py-4 text-right">
                        <button 
                          onClick={() => handleRemoveStudent(studentId)}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-red-50 hover:text-red-500 transition-colors" 
                          title="Xóa học viên"
                         aria-label={`Xóa ${fullName} khỏi lớp`}>
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                      Chưa có học viên nào trong lớp.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <AddStudentModal 
        isOpen={isAddStudentModalOpen}
        onClose={() => setIsAddStudentModalOpen(false)}
        classId={classId}
        onSuccess={handleStudentAdded}
      />

      {activeTab === "content" && (
        <section className="soft-card p-5 sm:p-6">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Nội dung khóa học ({classData.course})</h2>
              <p className="text-sm text-slate-500">Danh sách các bài học và bài kiểm tra thuộc lớp này.</p>
            </div>
            {(classData as any).courseId && (
              <Link 
                href={`/dashboard/teacher/courses/${(classData as any).courseId}`}
                className="ui-btn ui-btn-primary"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                Chỉnh sửa nội dung
              </Link>
            )}
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-6 text-center text-sm text-blue-800">
              <p>Nội dung khóa học được kế thừa từ khóa học gốc.</p>
              <p className="mt-2 text-slate-500">Để xem chi tiết hoặc chỉnh sửa các chương/bài giảng, vui lòng nhấn vào nút <strong>Chỉnh sửa nội dung</strong>.</p>
            </div>
          </div>
        </section>
      )}

      {activeTab === "sessions" && (
        <ClassSessionsView classId={classId} />
      )}
    </DashboardLayout>
  );
}
