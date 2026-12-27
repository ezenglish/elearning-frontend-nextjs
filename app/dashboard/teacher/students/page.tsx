"use client";

import Link from "next/link";
import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TEACHER_ROUTES } from "@/constants/routes";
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
          className="ui-field max-w-md"
        />
        {visible.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-sm text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Học viên</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Lớp</th>
                  <th className="px-4 py-3 font-semibold">Chuyên cần</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => (
                  <tr key={`${s.classId}-${s.studentId}`} className="border-b border-border">
                    <td className="px-4 py-4 font-medium">
                      <Link
                        href={TEACHER_ROUTES.STUDENT(s.classId, s.studentId)}
                        className="text-primary-hover hover:underline"
                      >
                        {s.fullName}
                      </Link>
                    </td>
                    <td className="px-4 py-4">{s.email}</td>
                    <td className="px-4 py-4">
                      <Link
                        href={TEACHER_ROUTES.CLASS(s.classId)}
                        className="font-medium text-primary-hover hover:underline"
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
