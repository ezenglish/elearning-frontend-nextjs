"use client";

import Link from "next/link";
import { BookOpen, CalendarCheck, ClipboardList, NotebookPen } from "lucide-react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { DueDate } from "@/components/student/DueDate";
import { GoalCard } from "@/components/student/GoalCard";
import { StudyTime } from "@/components/student/StudyTime";
import { TodayPanel } from "@/components/student/TodayPanel";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TONES } from "@/constants/tones";
import { useApiData } from "@/hooks/useApiData";
import { studentService } from "@/services/student.service";

/** Wrapped, because "no goal yet" is an answer too. */
const loadGoal = async () => ({ value: await studentService.getGoal() });

export default function StudentDashboardPage() {
  const overview = useApiData(studentService.getOverview);
  const goal = useApiData(loadGoal);
  const today = useApiData(studentService.getToday);
  const upcoming = useApiData(studentService.getScheduleUpcoming);
  const classes = useApiData(studentService.getMyClasses);
  const data = overview.data;
  const homework = data?.pendingHomework ?? [];

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Tổng quan"
      subtitle="Theo dõi tiến độ và tiếp tục lộ trình của bạn."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      {goal.data && (
        <div className="mb-6">
          <GoalCard initial={goal.data.value} />
        </div>
      )}
      {data && today.data ? (
        <TodayPanel data={data} tasks={today.data} />
      ) : (
        <div className="soft-card p-5">
          <DataState loading={overview.loading || today.loading} error={overview.error || today.error} empty="" />
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
        <StatCard
          icon={BookOpen}
          tone={TONES.class}
          label="Lớp đang học"
          value={String(classes.data?.length ?? "–")}
        />
        <StatCard
          icon={CalendarCheck}
          tone={TONES.people}
          label="Chuyên cần"
          value={data?.markedSessions ? `${data.attendedSessions}/${data.markedSessions}` : "–"}
          hint={data?.markedSessions === 0 ? "Chưa có buổi nào được điểm danh" : "Số buổi có mặt / đã điểm danh"}
        />
        <StatCard
          icon={NotebookPen}
          tone={TONES.homework}
          label="Bài tập chưa nộp"
          value={data ? String(homework.length) : "–"}
        />
        <StatCard
          icon={ClipboardList}
          tone={TONES.exam}
          label="Bài thi gần nhất"
          value={
            data?.lastExam
              ? data.lastExam.score !== null
                ? String(data.lastExam.score)
                : `${data.lastExam.correct ?? 0} câu đúng`
              : "–"
          }
          hint={data?.lastExam ? undefined : "Bạn chưa thi thử đủ 7 Part"}
        />
      </div>

      <div className="mt-6">
        <StudyTime />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Bài tập chưa nộp</h2>
          {homework.length ? (
            <ul className="mt-3 divide-y divide-border">
              {homework.map((item) => (
                <li
                  key={item.assignmentId}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{item.title}</p>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {item.courseTitle}, {item.lessonTitle}
                    </p>
                    {item.dueDate && <DueDate date={item.dueDate} />}
                  </div>
                  <Link
                    href={`/homework/${item.assignmentId}`}
                    className="ui-btn ui-btn-primary shrink-0"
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
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">Lịch học sắp tới</h2>
            <Link href="/dashboard/student/schedule" className="ui-btn ui-btn-link">
              Xem lịch học
            </Link>
          </div>
          {upcoming.data?.length ? (
            <ul className="mt-3 divide-y divide-border">
              {upcoming.data.map((s) => (
                <li
                  key={s.sessionId}
                  className="flex items-start justify-between gap-3 py-3"
                >
                  <span className="font-medium text-slate-900">
                    {s.lessonTitle || s.className}
                    {s.status === "CANCELLED" ? (
                      <span className="ui-badge ml-2 bg-red-50 text-red-700">Đã hủy</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 text-right text-sm tabular-nums text-slate-600">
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
        </section>
      </div>
    </DashboardLayout>
  );
}
