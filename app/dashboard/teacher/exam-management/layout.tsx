import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

export default function ExamManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Quản lý đề thi TOEIC"
      subtitle="Hệ thống quản lý ngân hàng câu hỏi, đề thi và bộ đề."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      layout="default"
    >
      {children}
    </DashboardLayout>
  );
}
