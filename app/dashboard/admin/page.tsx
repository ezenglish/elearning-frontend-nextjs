"use client";

import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useApiData } from "@/hooks/useApiData";
import { adminService } from "@/services/admin.service";

export default function AdminDashboardPage() {
  const stats = useApiData(adminService.getStats);
  const users = useApiData(adminService.getUsers);
  const [search, setSearch] = useState("");

  const s = stats.data;
  const keyword = search.trim().toLowerCase();
  const visible = (users.data ?? []).filter((u) =>
    `${u.full_name ?? ""} ${u.email}`.toLowerCase().includes(keyword)
  );

  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Trung tâm quản trị"
      subtitle="Tổng quan người dùng, khóa học và lớp học."
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
    >
      {stats.error ? <DataState {...stats} empty="" /> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" id="thong-ke">
        <StatCard
          label="Người dùng"
          value={String(s?.users ?? "–")}
          hint={s ? `+${s.newUsers} trong 7 ngày qua` : undefined}
        />
        <StatCard label="Học viên" value={String(s?.students ?? "–")} accent="emerald" />
        <StatCard label="Giảng viên" value={String(s?.teachers ?? "–")} accent="violet" />
        <StatCard
          label="Lớp đang mở"
          value={String(s?.classes ?? "–")}
          hint={s ? `${s.courses} khóa học, ${s.lessons} bài học` : undefined}
          accent="amber"
        />
      </div>

      <section className="soft-card mt-6 p-6" id="nguoi-dung">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Người dùng</h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc email..."
            aria-label="Tìm người dùng"
            className="w-full max-w-xs rounded-xl border border-slate-200 px-4 py-2 text-sm outline-none focus:border-blue-500"
          />
        </div>
        {visible.length ? (
          <div className="mt-4 max-h-[32rem] overflow-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Họ tên</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Vai trò</th>
                  <th className="px-4 py-3 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((u) => (
                  <tr key={u.user_id} className="border-b border-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">{u.full_name || "–"}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">
                      {u.user_roles.map((r) => r.roles?.role_name).filter(Boolean).join(", ") || "–"}
                    </td>
                    <td className="px-4 py-3">{u.is_active === false ? "Đã khóa" : "Hoạt động"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <DataState {...users} empty="Không có người dùng nào." />
        )}
      </section>
    </DashboardLayout>
  );
}
