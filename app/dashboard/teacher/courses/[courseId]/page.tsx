"use client";

import { use } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import CourseSessionsView from "@/components/teacher/CourseSessionsView";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

type PageProps = {
  params: Promise<{ courseId: string }>;
};

export default function TeacherCourseSessionsPage({ params }: PageProps) {
  const { courseId } = use(params);

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Quản lý buổi học"
      subtitle="Theo dõi lịch học, bài tập và tài liệu của khóa học."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      layout="focus"
    >
      <CourseSessionsView courseId={courseId} />
    </DashboardLayout>
  );
}
