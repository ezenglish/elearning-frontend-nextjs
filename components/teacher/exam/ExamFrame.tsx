import type { ReactNode } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

/** Frame of the exam pages: title, back link and main buttons in the page header. */
export default function ExamFrame(props: {
  title: string;
  subtitle?: string;
  back?: { label: string; href: string };
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
      {...props}
    />
  );
}
