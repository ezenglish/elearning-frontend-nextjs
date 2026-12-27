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
      <div>
        <div className="flex justify-end">
          <Link
            href="/dashboard/teacher/courses/create"
            className="ui-btn ui-btn-primary"
          >
            Tạo khóa học
          </Link>
        </div>

        <TeacherCourseList />
      </div>
    </DashboardLayout>
  );
}
