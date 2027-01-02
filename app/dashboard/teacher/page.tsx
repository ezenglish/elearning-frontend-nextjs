"use client";

import Link from "next/link";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import TeacherCourseList from "@/components/teacher/TeacherCourseList";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TEACHER_ROUTES } from "@/constants/routes";
import { CalendarDays, ClipboardCheck, NotebookPen, Users } from "lucide-react";
import { TONES } from "@/constants/tones";
import { useApiData } from "@/hooks/useApiData";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import { getDisplayName } from "@/lib/user-display";
import { teacherService } from "@/services/teacher.service";
import type { ScheduleSession } from "@/types/session.type";

const formatTime = (value: string | null) => value?.slice(11, 16) ?? "";
const isCancelled = (session: ScheduleSession) => session.status?.toUpperCase() === "CANCELLED";
const pad = (value: number) => String(value).padStart(2, "0");
const dayKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** The next session that has not ended, within 60 days. Dates and times carry no zone, so they compare as text. */
const loadNextSession = async () => {
  const now = new Date();
  const until = new Date(now);
  until.setDate(until.getDate() + 60);
  const sessions = await teacherService.getSchedule(dayKey(now), dayKey(until));
  const current = `${dayKey(now)} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const next = sessions
    .filter((session) => !isCancelled(session) && session.status?.toUpperCase() !== "COMPLETED")
    .map((session) => ({
      session,
      start: `${session.session_date.slice(0, 10)} ${formatTime(session.start_time)}`,
      end: `${session.session_date.slice(0, 10)} ${formatTime(session.end_time ?? session.start_time)}`,
    }))
    .filter(({ end }) => end > current)
    .sort((a, b) => a.start.localeCompare(b.start))[0];
  return { value: next?.session ?? null };
};

function dayName(date: string) {
  const day = date.slice(0, 10);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (day === dayKey(new Date())) return "hôm nay";
  if (day === dayKey(tomorrow)) return "ngày mai";
  return `ngày ${day.split("-").reverse().join("/")}`;
}

function NextSession({ session }: { session: ScheduleSession }) {
  const place = session.room ? `phòng ${session.room.replace(/^phòng\s+/i, "")}` : session.meeting_url ? "học online" : "";
  return (
    <section className="flex flex-col gap-5 rounded-[1.25rem] bg-blue-950 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-7">
      <div className="min-w-0">
        <p className="text-blue-100">Buổi dạy tiếp theo</p>
        <h2 className="mt-1 break-words text-2xl font-bold sm:text-[1.5rem] sm:leading-8">
          {session.class_info.class_name}, {formatTime(session.start_time)} {dayName(session.session_date)}
        </h2>
        <p className="mt-1 text-blue-100">
          {[session.lesson_plan?.title ?? "Chưa chọn nội dung", place].filter(Boolean).join(", ")}
        </p>
      </div>
      <Link
        href={`${TEACHER_ROUTES.CLASS(session.class_info.class_id)}?tab=sessions`}
        className="ui-btn ui-btn-primary shrink-0"
      >
        Chuẩn bị buổi học
      </Link>
    </section>
  );
}

export default function TeacherDashboardPage() {
  const today = useApiData(teacherService.getScheduleToday);
  const next = useApiData(loadNextSession);
  const students = useApiData(teacherService.getMyStudents);
  const overview = useApiData(teacherService.getOverview);
  const { user } = useAuthSnapshot();
  const name = getDisplayName(user);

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
      title={name ? `Chào ${name}` : "Tổng quan"}
      subtitle="Lớp học, học viên và lịch dạy của bạn."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="space-y-6">
        {next.data?.value ? <NextSession session={next.data.value} /> : null}

        <div className="grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-4">
          <StatCard
            icon={CalendarDays}
            tone={TONES.class}
            label="Buổi dạy hôm nay"
            value={today.data ? String(today.data.filter((s) => !isCancelled(s)).length) : "–"}
          />
          <StatCard
            icon={Users}
            tone={TONES.people}
            label="Học viên đang học"
            value={String(studentCount ?? "–")}
          />
          <StatCard
            icon={ClipboardCheck}
            tone={TONES.review}
            label="Buổi chưa điểm danh"
            value={String(overview.data?.unmarkedSessions ?? "–")}
            hint="Các buổi đã qua"
          />
          <StatCard
            icon={NotebookPen}
            tone={TONES.homework}
            label="Bài tập đã nộp"
            value={String(overview.data?.submissionsLast7Days ?? "–")}
            hint="Trong 7 ngày qua"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="soft-card min-w-0 p-6">
            <h2 className="text-lg font-bold text-slate-900">Lớp học hôm nay</h2>
            {today.data?.length ? (
              <ul className="mt-2 divide-y divide-border">
                {today.data.map((s) => (
                  <li key={s.session_id} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0">
                      <p className="break-words font-semibold text-slate-900">{s.class_info.class_name}</p>
                      <p className="break-words text-sm text-slate-600">
                        {[formatTime(s.start_time), formatTime(s.end_time)].filter(Boolean).join(" - ")}
                        {s.lesson_plan ? `, ${s.lesson_plan.title}` : ""}
                      </p>
                    </div>
                    {isCancelled(s) ? (
                      <span className="ui-badge bg-red-50 text-red-700">Đã hủy</span>
                    ) : (
                      <Link
                        href={`${TEACHER_ROUTES.CLASS(s.class_info.class_id)}?tab=sessions`}
                        className="ui-btn ui-btn-outline ui-btn-sm shrink-0"
                      >
                        Vào lớp
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <DataState {...today} empty="Hôm nay bạn không có buổi dạy." />
            )}
          </section>

          <section className="soft-card min-w-0 p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">Học viên vắng nhiều</h2>
              <Link href="/dashboard/teacher/students" className="text-sm font-semibold text-primary-hover hover:underline">
                Xem tất cả
              </Link>
            </div>
            {absentees.length ? (
              <ul className="mt-2 divide-y divide-border">
                {absentees.map((s) => (
                  <li key={`${s.classId}-${s.studentId}`} className="flex items-center justify-between gap-4 py-3.5">
                    <div className="min-w-0">
                      <Link
                        href={TEACHER_ROUTES.STUDENT(s.classId, s.studentId)}
                        className="break-words font-semibold text-slate-900 hover:text-primary-hover hover:underline"
                      >
                        {s.fullName}
                      </Link>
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

        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-900">Khóa học của tôi</h2>
          <TeacherCourseList />
        </section>
      </div>
    </DashboardLayout>
  );
}
