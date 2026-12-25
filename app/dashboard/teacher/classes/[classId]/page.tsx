"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { classService } from "@/services/class";
import { ClassItem, StudentInClass } from "@/types/class";
import AddStudentModal from "@/components/teacher/AddStudentModal";
import ClassSessionsView from "@/components/teacher/ClassSessionsView";

// Icons
function ArrowLeftIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 19-7-7 7-7" />
      <path d="M19 12H5" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </svg>
  );
}

function BookOpenIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

const MOCK_COURSE_CONTENT = [
  { id: "u1", title: "Unit 1: Introductions", type: "Lesson", duration: "45 mins" },
  { id: "u2", title: "Unit 1 Quiz", type: "Quiz", duration: "15 mins" },
  { id: "u3", title: "Unit 2: Daily Routines", type: "Lesson", duration: "60 mins" },
];

export default function ClassDetailsPage() {
  const params = useParams();
  const classId = params.classId as string;
  const confirm = useConfirm();
  
  const [activeTab, setActiveTab] = useState<"students" | "content" | "sessions">("students");
  const [classData, setClassData] = useState<ClassItem | null>(null);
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
        title="Đang tải..."
        sidebarItems={TEACHER_SIDEBAR_ITEMS}
      >
        <div className="text-center py-12 text-slate-500">Đang tải thông tin lớp...</div>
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
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  fetchData();
                }}
                className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
              >
                Thử lại
              </button>
            </div>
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
      title="Chi tiết lớp học"
      subtitle={`Quản lý học viên và nội dung cho ${classData.name}`}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/dashboard/teacher/classes"
          className="flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeftIcon />
          Quay lại danh sách lớp
        </Link>
      </div>

      <div className="mb-6 flex gap-4 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("students")}
          className={`pb-3 text-sm font-semibold transition-colors ${
            activeTab === "students"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Danh sách học viên
        </button>
        <button
          onClick={() => setActiveTab("sessions")}
          className={`pb-3 text-sm font-semibold transition-colors ${
            activeTab === "sessions"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Buổi học
        </button>
        <button
          onClick={() => setActiveTab("content")}
          className={`pb-3 text-sm font-semibold transition-colors ${
            activeTab === "content"
              ? "border-b-2 border-blue-600 text-blue-600"
              : "text-slate-500 hover:text-slate-700"
          }`}
        >
          Nội dung khóa học
        </button>
      </div>

      {activeTab === "students" && (
        <section className="soft-card p-6">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Học viên ({students.length})</h2>
              <p className="text-sm text-slate-500">Quản lý và theo dõi tiến độ của học viên trong lớp.</p>
            </div>
            <button 
              onClick={() => setIsAddStudentModalOpen(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
            >
              <PlusIcon />
              Thêm học viên
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 rounded-tl-xl font-semibold">Học viên</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Chuyên cần</th>
                  <th className="px-4 py-3 font-semibold">Tiến độ</th>
                  <th className="px-4 py-3 rounded-tr-xl font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const progress = student.progress || 0;
                  // Handle both nested `user` object and flattened backend response
                  const studentId = student.userId || student.user?.id || student.id;
                  const fullName = student.user?.fullName || (student as any).fullName || "Unknown";
                  const email = student.user?.email || (student as any).email || "";
                  const avatar = student.user?.avatar || (student as any).avatar;
                  
                  return (
                    <tr key={studentId || Math.random().toString()} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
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
                      <td className="px-4 py-4">{student.attendance || "-"}</td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-24 rounded-full bg-slate-100">
                            <div
                              className={`h-1.5 rounded-full ${
                                progress >= 80 ? "bg-emerald-500" : progress >= 50 ? "bg-blue-500" : "bg-amber-500"
                              }`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">{progress}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button 
                          onClick={() => handleRemoveStudent(studentId)}
                          className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors" 
                          title="Xóa học viên"
                        >
                          <TrashIcon />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {students.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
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
        <section className="soft-card p-6">
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Nội dung khóa học ({classData.course?.name})</h2>
              <p className="text-sm text-slate-500">Danh sách các bài học và bài kiểm tra thuộc lớp này.</p>
            </div>
            {(classData as any).courseId && (
              <Link 
                href={`/dashboard/teacher/courses/${(classData as any).courseId}`}
                className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-slate-200 transition hover:bg-slate-800"
              >
                <BookOpenIcon />
                Chỉnh sửa nội dung
              </Link>
            )}
          </div>

          <div className="space-y-3">
            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-6 text-center text-sm text-blue-800">
              <p>Nội dung khóa học được kế thừa từ khóa học gốc.</p>
              <p className="mt-2 text-slate-500">Để xem chi tiết hoặc chỉnh sửa các chương/bài giảng, vui lòng nhấn vào nút <strong>"Chỉnh sửa nội dung"</strong> ở góc trên bên phải.</p>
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