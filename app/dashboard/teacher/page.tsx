"use client";

import Link from "next/link";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import TeacherCourseList from "@/components/teacher/TeacherCourseList";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useApiData } from "@/hooks/useApiData";
import { teacherService } from "@/services/teacher.service";

const formatTime = (value: string | null) => value?.slice(11, 16) ?? "";

export default function TeacherDashboardPage() {
  const today = useApiData(teacherService.getScheduleToday);
  const students = useApiData(teacherService.getMyStudents);
  const overview = useApiData(teacherService.getOverview);

  const studentCount = students.data && new Set(students.data.map((s) => s.studentId)).size;
  const absentees = (students.data ?? [])
    .map((s) => ({ ...s, absent: s.markedSessions - s.attendedSessions }))
    .filter((s) => s.absent > 0)
    .sort((a, b) => b.absent - a.absent)
    .slice(0, 5);

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Trung tâm giảng dạy"
      subtitle="Quản lý lớp học, học viên và lịch dạy trong một nơi."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Buổi dạy hôm nay" value={String(today.data?.length ?? "–")} />
        <StatCard
          label="Học viên đang học"
          value={String(studentCount ?? "–")}
          accent="emerald"
        />
        <StatCard
          label="Buổi chưa điểm danh"
          value={String(overview.data?.unmarkedSessions ?? "–")}
          hint="Các buổi đã qua"
          accent="amber"
        />
        <StatCard
          label="Bài tập đã nộp"
          value={String(overview.data?.submissionsLast7Days ?? "–")}
          hint="Trong 7 ngày qua"
          accent="violet"
        />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="soft-card min-w-0 p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Lớp học hôm nay</h2>
          {today.data?.length ? (
            <ul className="mt-2">
              {today.data.map((s) => (
                <li
                  key={s.session_id}
                  className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="break-words font-semibold text-slate-900">
                      {s.class_info.class_name}
                      {s.status === "CANCELLED" ? (
                        <span className="ml-2 text-xs text-red-700">Đã hủy</span>
                      ) : null}
                    </p>
                    <p className="break-words text-sm text-slate-600">
                      {[formatTime(s.start_time), formatTime(s.end_time)].filter(Boolean).join(" - ")}
                      {s.lesson_plan ? `, ${s.lesson_plan.title}` : ""}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/teacher/classes/${s.class_info.class_id}`}
                    className="ui-btn ui-btn-primary shrink-0"
                  >
                    Vào lớp
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <DataState {...today} empty="Hôm nay bạn không có buổi dạy." />
          )}
        </section>

        <section className="soft-card min-w-0 p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Học viên vắng nhiều</h2>
            <Link
              href="/dashboard/teacher/students"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Xem tất cả
            </Link>
          </div>
          {absentees.length ? (
            <ul className="mt-2">
              {absentees.map((s) => (
                <li
                  key={`${s.classId}-${s.studentId}`}
                  className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="break-words font-semibold text-slate-900">{s.fullName}</p>
                    <p className="break-words text-sm text-slate-600">{s.className}</p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-red-700">
                    Vắng {s.absent}/{s.markedSessions} buổi
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <DataState {...students} empty="Chưa ghi nhận học viên vắng." />
          )}
        </section>
      </div>

      <section className="mt-6">
        <h2 className="text-lg font-bold text-slate-900">Khóa học của tôi</h2>
        <TeacherCourseList />
      </section>
    </DashboardLayout>
  );
}
