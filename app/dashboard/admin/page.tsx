"use client";

import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import Pager, { usePages } from "@/components/dashboard/Pager";
import SearchField from "@/components/dashboard/SearchField";
import StatCard from "@/components/dashboard/StatCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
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
  const matching = (users.data ?? []).filter((u) =>
    `${u.full_name ?? ""} ${u.email}`.toLowerCase().includes(keyword)
  );
  const { shown, ...pages } = usePages(matching);

  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Tổng quan"
      subtitle="Người dùng, khóa học và lớp học của trung tâm."
      sidebarItems={ADMIN_SIDEBAR_ITEMS}
    >
      {stats.error ? <DataState {...stats} empty="" /> : null}
      <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4" id="thong-ke">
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

      <section className="mt-6 scroll-mt-6" id="nguoi-dung">
        <h2 className="text-lg font-bold text-slate-900">Người dùng</h2>
        <SearchField label="Tìm theo tên hoặc email" value={search} onChange={setSearch} className="my-4 max-w-md" />
        {shown.length ? (
          <>
            <div className="soft-card overflow-hidden">
              <Table className="min-w-[640px]">
                <TableHeader>
                  <TableRow>
                    {["Họ tên", "Email", "Vai trò", "Trạng thái"].map((head) => (
                      <TableHead key={head}>{head}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {shown.map((u) => (
                    <TableRow key={u.user_id}>
                      <TableCell className="font-semibold text-slate-900">{u.full_name || "Chưa có tên"}</TableCell>
                      <TableCell>{u.email}</TableCell>
                      <TableCell>
                        {u.user_roles
                          .map((r) => ROLE_LABELS[r.roles?.role_name ?? ""] ?? r.roles?.role_name)
                          .filter(Boolean)
                          .join(", ") || "Chưa có"}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`ui-badge ${
                            u.is_active === false ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"
                          }`}
                        >
                          {u.is_active === false ? "Đã khóa" : "Hoạt động"}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <Pager {...pages} total={matching.length} noun="người dùng" />
          </>
        ) : (
          <div className="soft-card p-6">
            <DataState {...users} empty="Không có người dùng nào." />
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
