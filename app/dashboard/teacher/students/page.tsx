"use client";

import Link from "next/link";
import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useApiData } from "@/hooks/useApiData";
import { teacherService } from "@/services/teacher.service";

export default function TeacherStudentsPage() {
  const students = useApiData(teacherService.getMyStudents);
  const [search, setSearch] = useState("");

  const keyword = search.trim().toLowerCase();
  const visible = (students.data ?? []).filter((s) =>
    `${s.fullName} ${s.email} ${s.className}`.toLowerCase().includes(keyword)
  );

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Học viên"
      subtitle="Tất cả học viên trong các lớp bạn đang dạy."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <section className="soft-card p-6">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên, email hoặc lớp..."
          aria-label="Tìm học viên"
          className="w-full max-w-md rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
        {visible.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Học viên</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Lớp</th>
                  <th className="px-4 py-3 font-semibold">Chuyên cần</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => (
                  <tr key={`${s.classId}-${s.studentId}`} className="border-b border-slate-50">
                    <td className="px-4 py-4 font-medium text-slate-900">{s.fullName}</td>
                    <td className="px-4 py-4">{s.email}</td>
                    <td className="px-4 py-4">
                      <Link
                        href={`/dashboard/teacher/classes/${s.classId}`}
                        className="font-medium text-blue-600 hover:text-blue-700"
                      >
                        {s.className}
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      {s.markedSessions ? `${s.attendedSessions}/${s.markedSessions} buổi` : "Chưa điểm danh"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <DataState {...students} empty="Không có học viên nào." />
        )}
      </section>
    </DashboardLayout>
  );
}
