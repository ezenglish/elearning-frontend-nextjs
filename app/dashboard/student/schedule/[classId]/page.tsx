"use client";

import { use } from "react";
import { notFound } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import ClassScheduleView from "@/components/schedule/ClassScheduleView";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getStudentClassById } from "@/src/mock/schedule";

type PageProps = {
  params: Promise<{ classId: string }>;
};

export default function StudentClassSchedulePage({ params }: PageProps) {
  const { classId } = use(params);
  const classData = getStudentClassById(classId);

  if (!classData) {
    notFound();
  }

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={classData.className}
      subtitle={`${classData.course} • ${classData.teacher}`}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <ClassScheduleView
        classData={classData}
        mode="student"
        backHref="/dashboard/student/schedule"
        scheduleOverviewHref="/dashboard/student/schedule"
      />
    </DashboardLayout>
  );
}
