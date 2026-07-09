import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import TeacherCourseList from "@/components/teacher/TeacherCourseList";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

export default function TeacherCoursesPage() {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Nội dung khóa học"
      subtitle="Quản lý module, bài học và tài liệu."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <section className="soft-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Nội dung khóa học
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Quản lý module, bài học và tài liệu.
            </p>
          </div>

          <Link
            href="/dashboard/teacher/courses/create"
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
          >
            + Tạo khóa học
          </Link>
        </div>

        <div className="mt-6">
          <TeacherCourseList />
        </div>
      </section>
    </DashboardLayout>
  );
}