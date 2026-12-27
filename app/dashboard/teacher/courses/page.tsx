import Link from "next/link";
import { Plus } from "lucide-react";
import DashboardLayout from "@/components/dashboard/Layout";
import TeacherCourseList from "@/components/teacher/TeacherCourseList";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

export default function TeacherCoursesPage() {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Nội dung khóa học"
      subtitle="Quản lý buổi học, tài liệu và bài tập của từng khóa."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      actions={
        <Link href="/dashboard/teacher/courses/create" className="ui-btn ui-btn-primary">
          <Plus className="h-5 w-5" aria-hidden="true" />
          Tạo khóa học
        </Link>
      }
    >
      <TeacherCourseList />
    </DashboardLayout>
  );
}
