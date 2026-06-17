"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import ClassScheduleView from "@/components/schedule/ClassScheduleView";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getTeacherClassById } from "@/src/mock/schedule";

type PageProps = {
  params: Promise<{ classId: string }>;
};

export default function TeacherClassSchedulePage({ params }: PageProps) {
  const { classId } = use(params);
  const classData = getTeacherClassById(classId);

  if (!classData) {
    notFound();
  }

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title={classData.className}
      subtitle={`${classData.course} • ${classData.teacher}`}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <ClassScheduleView
        classData={classData}
        mode="teacher"
        backHref="/dashboard/teacher/schedule"
        scheduleOverviewHref="/dashboard/teacher/schedule"
      />
    </DashboardLayout>
  );
}
