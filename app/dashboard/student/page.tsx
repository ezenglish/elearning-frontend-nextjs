"use client";

import Link from "next/link";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useApiData } from "@/hooks/useApiData";
import { studentService } from "@/services/student.service";

const linkClass =
  "mt-4 block w-full rounded-xl bg-[#2B6BF3] px-4 py-2 text-center text-sm font-semibold text-white transition hover:bg-[#1F5AE0]";

export default function StudentDashboardPage() {
  const overview = useApiData(studentService.getOverview);
  const upcoming = useApiData(studentService.getScheduleUpcoming);
  const classes = useApiData(studentService.getMyClasses);
  const data = overview.data;
  const homework = data?.pendingHomework ?? [];

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Trung tâm học tập"
      subtitle="Theo dõi tiến độ và tiếp tục lộ trình của bạn."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Lớp đang học" value={String(classes.data?.length ?? "–")} />
        <StatCard
          label="Chuyên cần"
          value={data?.markedSessions ? `${data.attendedSessions}/${data.markedSessions}` : "–"}
          hint="Số buổi có mặt / đã điểm danh"
          accent="emerald"
        />
        <StatCard
          label="Bài tập chưa nộp"
          value={data ? String(homework.length) : "–"}
          accent="amber"
        />
        <StatCard
          label="Bài thi gần nhất"
          value={
            data?.lastExam
              ? data.lastExam.score !== null
                ? String(data.lastExam.score)
                : `${data.lastExam.correct ?? 0} câu đúng`
              : "–"
          }
          hint={data?.lastExam ? undefined : "Bạn chưa làm bài thi thử nào"}
          accent="violet"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Bài tập chưa nộp</h2>
          {homework.length ? (
            <ul className="mt-4 space-y-3">
              {homework.map((item) => (
                <li
                  key={item.assignmentId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#1F2937]">{item.title}</p>
                    <p className="truncate text-xs text-slate-500">
                      {item.courseTitle} • {item.lessonTitle}
                    </p>
                  </div>
                  <Link
                    href={`/homework/${item.assignmentId}`}
                    className="shrink-0 rounded-xl bg-[#2B6BF3] px-4 py-2 text-sm font-semibold text-white"
                  >
                    Làm bài
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <DataState {...overview} empty="Bạn đã nộp hết bài tập." />
          )}
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Lịch học sắp tới</h2>
          {upcoming.data?.length ? (
            <ul className="mt-4 space-y-3">
              {upcoming.data.map((s) => (
                <li
                  key={s.sessionId}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3"
                >
                  <span className="text-sm font-medium text-[#1F2937]">
                    {s.lessonTitle || s.className}
                    {s.status === "CANCELLED" ? (
                      <span className="ml-2 text-xs font-semibold text-red-500">Đã hủy</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-right text-xs text-slate-500">
                    <span className="block font-semibold">
                      {s.date.split("-").reverse().join("/")}
                    </span>
                    {s.startTime}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <DataState {...upcoming} empty="Chưa có buổi học sắp tới." />
          )}
          <Link href="/dashboard/student/schedule" className={linkClass}>
            Xem lịch học
          </Link>
        </section>
      </div>
    </DashboardLayout>
  );
}
