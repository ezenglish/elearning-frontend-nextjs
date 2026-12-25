import DashboardLayout from "@/components/dashboard/Layout";
import HomeworkBuilder from "@/components/teacher/HomeworkBuilder";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

export const metadata = {
  title: "Tạo bài tập | Easy English",
};

export default function CreateHomeworkPage() {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Tạo bài tập"
      subtitle="Tạo bài tập TOEIC cho học viên."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="mx-auto max-w-4xl">
        <HomeworkBuilder />
      </div>
    </DashboardLayout>
  );
}
