import CourseCreateForm from "@/components/teacher/CourseCreateForm";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

export const metadata = {
  title: "Tạo khóa học mới | Easy English",
};

export default function CreateCoursePage() {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Tạo khóa học"
      back={{ label: "Nội dung khóa học", href: "/dashboard/teacher/courses" }}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <CourseCreateForm />
    </DashboardLayout>
  );
}
