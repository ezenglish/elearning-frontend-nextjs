"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, type ReactNode } from "react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { ScoreChart } from "@/components/practice/ScoreChart";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TEACHER_ROUTES } from "@/constants/routes";
import { useApiData } from "@/hooks/useApiData";
import { formatDateTime } from "@/lib/attempt-label";
import { formatDay } from "@/lib/day";
import { classReportService } from "@/services/class-report.service";
import type { StudentReport } from "@/types/class-report";

/** Attendance, homework and mock exam scores of one student, on one page. */
export default function StudentProfilePage() {
  const { classId, studentId } = useParams<{ classId: string; studentId: string }>();
  const load = useCallback(() => classReportService.getStudent(classId, studentId), [classId, studentId]);
  const report = useApiData(load);
  const data = report.data;

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title={data?.fullName ?? "Hồ sơ học viên"}
      subtitle={data ? `${data.email}, lớp ${data.className}${data.active ? "" : " (đã rời lớp)"}` : undefined}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <Link
        href={TEACHER_ROUTES.CLASS(classId)}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Về lớp học
      </Link>
      {data ? (
        <Profile data={data} />
      ) : (
        <div className="soft-card p-5">
          <DataState {...report} empty="" />
        </div>
      )}
    </DashboardLayout>
  );
}

function Profile({ data }: { data: StudentReport }) {
  const { summary } = data;
  const scores = [...data.exams]
    .reverse()
    .flatMap((exam) =>
      exam.submittedAt
        ? [
            {
              attempt_id: exam.attemptId,
              submitted_at: exam.submittedAt,
              score: exam.score,
              listening_score: exam.listening,
              reading_score: exam.reading,
              test_title: exam.testTitle,
            },
          ]
        : []
    );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Chuyên cần"
          value={summary.markedSessions ? `${summary.attendedSessions}/${summary.markedSessions}` : "–"}
          hint={summary.markedSessions ? "Số buổi có mặt / đã điểm danh" : "Chưa có buổi nào được điểm danh"}
          accent="emerald"
        />
        <StatCard
          label="Bài tập đã nộp"
          value={summary.homeworkAssigned ? `${summary.homeworkSubmitted}/${summary.homeworkAssigned}` : "–"}
          hint={
            summary.homeworkAssigned === 0
              ? "Chưa có bài tập nào được giao"
              : summary.homeworkLate
                ? `${summary.homeworkLate} bài nộp trễ`
                : undefined
          }
          accent="amber"
        />
        <StatCard
          label="Điểm bài tập trung bình"
          value={summary.homeworkAverage !== null ? String(summary.homeworkAverage) : "–"}
          hint={summary.homeworkAverage !== null ? "Lần nộp chính thức, thang 100" : "Chưa nộp bài nào"}
        />
        <StatCard
          label="Thi thử gần nhất"
          value={summary.lastExamScore !== null ? String(summary.lastExamScore) : "–"}
          hint={
            summary.bestExamScore !== null
              ? `Cao nhất ${summary.bestExamScore}, đã thi ${summary.examCount} lần`
              : "Chưa thi thử đủ 7 part"
          }
          accent="violet"
        />
      </div>

      <Section title="Buổi học và nhận xét" empty="Chưa có buổi học nào được điểm danh." count={data.sessions.length}>
        {data.sessions.map((session) => (
          <li key={session.sessionId} className="py-3">
            <div className="flex items-start justify-between gap-4">
              <span className="min-w-0">
                <span className="block font-medium text-slate-900">{session.lessonTitle ?? "Buổi học"}</span>
                <span className="block text-sm tabular-nums text-slate-600">{formatDay(session.date)}</span>
              </span>
              <span
                className={`shrink-0 text-sm font-semibold ${session.attended ? "text-emerald-700" : "text-red-700"}`}
              >
                {session.attended ? "Có mặt" : "Vắng"}
              </span>
            </div>
            {session.comment && (
              <p className="mt-2 whitespace-pre-line break-words rounded-lg bg-background px-3 py-2 text-sm text-slate-800">
                {session.comment}
              </p>
            )}
          </li>
        ))}
      </Section>

      <Section title="Bài tập" empty="Chưa có bài tập nào được giao." count={data.homework.length}>
        {data.homework.map((item) => (
          <li key={item.assignmentId} className="flex items-start justify-between gap-4 py-3">
            <span className="min-w-0">
              <span className="block font-medium text-slate-900">{item.title}</span>
              <span className="block text-sm text-slate-600">
                {item.lessonTitle}
                {item.dueDate ? `, hạn ${formatDay(item.dueDate)}` : ""}
              </span>
            </span>
            <span className="shrink-0 text-right text-sm tabular-nums">
              {item.status === "submitted" ? (
                <>
                  <span className="block font-semibold text-slate-900">{item.score} điểm</span>
                  <span className={`block ${item.late ? "font-semibold text-amber-800" : "text-slate-600"}`}>
                    {item.late ? "Nộp trễ" : "Đã nộp"}
                  </span>
                </>
              ) : (
                <span className={item.overdue ? "font-semibold text-red-700" : "text-slate-600"}>
                  {item.status === "in_progress" ? "Đang làm dở" : "Chưa nộp"}
                  {item.overdue ? ", quá hạn" : ""}
                </span>
              )}
            </span>
          </li>
        ))}
      </Section>

      <section className="soft-card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Điểm thi thử</h2>
        {scores.length > 1 && <ScoreChart scores={scores} />}
        {data.exams.length > 0 ? (
          <ul className="mt-3 divide-y divide-border">
            {data.exams.map((exam) => (
              <li key={exam.attemptId} className="flex items-start justify-between gap-4 py-3">
                <span className="min-w-0">
                  <span className="block font-medium text-slate-900">{exam.testTitle}</span>
                  <span className="block text-sm text-slate-600">
                    {exam.submittedAt ? formatDateTime(exam.submittedAt) : ""}
                  </span>
                </span>
                <span className="shrink-0 text-right text-sm tabular-nums">
                  <span className="block font-semibold text-slate-900">{exam.score} điểm</span>
                  <span className="block text-slate-600">
                    Nghe {exam.listening}, đọc {exam.reading}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-slate-600">Học viên chưa thi thử đủ 7 part lần nào.</p>
        )}
      </section>
    </div>
  );
}

function Section({
  title,
  empty,
  count,
  children,
}: {
  title: string;
  empty: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="soft-card p-5 sm:p-6">
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      {count > 0 ? (
        <ul className="mt-2 divide-y divide-border">{children}</ul>
      ) : (
        <p className="mt-3 text-slate-600">{empty}</p>
      )}
    </section>
  );
}
