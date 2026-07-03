"use client";

import { use } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import AssignmentManagementView from "@/components/teacher/AssignmentManagementView";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

type PageProps = {
  params: Promise<{ courseId: string; sessionId: string }>;
};

export default function SessionAssignmentsPage({ params }: PageProps) {
  const { courseId, sessionId } = use(params);

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Quản lý đề thi"
      subtitle="Tạo và quản lý đề thi TOEIC theo cấu trúc phân cấp."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      layout="focus"
    >
      <AssignmentManagementView courseId={courseId} sessionId={sessionId} />
    </DashboardLayout>
  );
}
