"use client";

import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { ADMIN_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useApiData } from "@/hooks/useApiData";
import { adminService } from "@/services/admin.service";

const ROLE_LABELS: Record<string, string> = {
  admin: "Quản trị viên",
  teacher: "Giảng viên",
  student: "Học viên",
};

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
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4" id="thong-ke">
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

      <section className="soft-card mt-6 p-5 sm:p-6" id="nguoi-dung">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900">Người dùng</h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên hoặc email"
            aria-label="Tìm người dùng"
            className="ui-field max-w-xs"
          />
        </div>
        {visible.length ? (
          <div className="mt-4 max-h-[32rem] overflow-auto">
            <table className="w-full min-w-[600px] text-left text-sm text-slate-600">
              <thead className="sticky top-0 bg-slate-50 text-sm text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Họ tên</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Vai trò</th>
                  <th className="px-4 py-3 font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((u) => (
                  <tr key={u.user_id} className="border-b border-border">
                    <td className="px-4 py-3 font-medium text-slate-900">{u.full_name || "–"}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">
                      {u.user_roles.map((r) => ROLE_LABELS[r.roles?.role_name ?? ""] ?? r.roles?.role_name).filter(Boolean).join(", ") || "–"}
                    </td>
                    <td className="px-4 py-3"><span
                        className={`ui-badge ${
                          u.is_active === false ? "bg-slate-100 text-slate-700" : "bg-emerald-50 text-emerald-800"
                        }`}
                      >
                        {u.is_active === false ? "Đã khóa" : "Hoạt động"}
                      </span></td>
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
