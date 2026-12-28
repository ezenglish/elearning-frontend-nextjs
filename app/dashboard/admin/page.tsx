"use client";

import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useApiData } from "@/hooks/useApiData";
import { adminService } from "@/services/admin.service";

export default function AdminDashboardPage() {
  const stats = useApiData(adminService.getStats);
  const s = stats.data;

  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Tổng quan"
      subtitle="Người dùng, khóa học và lớp học của trung tâm."
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
    >
      {stats.error ? <DataState {...stats} empty="" /> : null}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <StatCard
          label="Người dùng"
          value={String(s?.users ?? "–")}
          hint={s ? `+${s.newUsers} trong 7 ngày qua` : undefined}
        />
        <StatCard label="Học viên" value={String(s?.students ?? "–")} />
        <StatCard label="Giảng viên" value={String(s?.teachers ?? "–")} />
        <StatCard
          label="Lớp đang mở"
          value={String(s?.classes ?? "–")}
          hint={s ? `${s.courses} khóa học, ${s.lessons} bài học` : undefined}
        />
      </div>
    </DashboardLayout>
  );
}
