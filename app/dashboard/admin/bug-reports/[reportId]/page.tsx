"use client";

import { useParams } from "next/navigation";
import BugReportThread from "@/components/bug-reports/BugReportThread";
import DashboardLayout from "@/components/dashboard/Layout";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

export default function AdminBugReportPage() {
  const { reportId } = useParams<{ reportId: string }>();
  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Chi tiết báo lỗi"
      back={{ label: "Báo lỗi", href: "/dashboard/admin/bug-reports" }}
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
    >
      <BugReportThread key={reportId} reportId={reportId} manage />
    </DashboardLayout>
  );
}
