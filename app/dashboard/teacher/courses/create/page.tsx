import CourseCreateForm from "@/components/teacher/CourseCreateForm";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

export const metadata = {
  title: "Tạo khóa học mới | Easy English",
};

export default function CreateCoursePage() {
  console.log("CourseCreateForm rendered");
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Tạo khóa học mới"
      subtitle="Điền thông tin khóa học và xuất bản lên hệ thống."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <CourseCreateForm />
    </DashboardLayout>
  );
}
