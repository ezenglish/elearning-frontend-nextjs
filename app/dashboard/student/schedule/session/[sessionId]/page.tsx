"use client";

import { useState, useEffect, use, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { studentService } from "@/services/student.service";

import { ArrowLeft, ClipboardList, FileText, Video } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { DueDate } from "@/components/student/DueDate";
import { formatTimeRange } from "@/components/teacher/session-display";
import { Skeleton } from "@/components/ui/skeleton";

interface SessionDetail {
  sessionId: string;
  date: string;
  startTime: string;
  endTime: string;
  meetingUrl: string | null;
  room: string | null;
  status: string;
  course: string;
  class: string;
  teacher: string;
  lesson: string;
  materials: any[];
  assignments: any[];
  attendance: any;
}

export default function StudentSessionDetailPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const router = useRouter();
  const resolvedParams = use(params);
  const [session, setSession] = useState<SessionDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const fetchDetail = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const data = await studentService.getSessionDetail(resolvedParams.sessionId);
      setSession(data);
    } catch (error) {
      console.error("Failed to fetch session detail", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải thông tin buổi học. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [resolvedParams.sessionId]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Chi tiết buổi học"
      subtitle="Thông tin chi tiết, tài liệu và bài tập của buổi học."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Quay lại
      </button>

      {isLoading ? (
        <div role="status" className="space-y-4">
          <span className="sr-only">Đang tải thông tin...</span>
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={fetchDetail} />
      ) : !session ? (
        <ErrorState message="Không tìm thấy buổi học." />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[2fr_1fr]">
          <div className="min-w-0 space-y-5">
            <section className="soft-card p-5 sm:p-6">
              <StatusBadge status={session.status || "scheduled"} />
              <h2 className="mt-3 text-xl font-bold text-slate-900 sm:text-2xl">
                {session.lesson || "Chưa có tiêu đề bài học"}
              </h2>
              <p className="mt-1 text-slate-600">
                {session.class}, {session.course}
              </p>

              <dl className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
                {[
                  ["Ngày học", new Date(session.date).toLocaleDateString("vi-VN")],
                  [
                    "Thời gian",
                    session.startTime && session.endTime
                      ? formatTimeRange(session.startTime, session.endTime)
                      : "Chưa xếp giờ",
                  ],
                  ["Phòng", session.room || "Chưa xếp phòng"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-slate-600">{label}</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>

              {session.meetingUrl ? (
                <a
                  href={session.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ui-btn ui-btn-primary ui-btn-lg mt-6 w-full sm:w-auto"
                >
                  <Video className="h-5 w-5" aria-hidden="true" />
                  Tham gia lớp học trực tuyến
                </a>
              ) : (
                <p className="mt-6 text-sm text-slate-600">Chưa có link học trực tuyến.</p>
              )}
            </section>

            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Tài liệu buổi học</h2>
              {session.materials?.length ? (
                <ul className="mt-2 divide-y divide-border">
                  {session.materials.map((mat, index) => (
                    <li key={index} className="flex items-center gap-3 py-3">
                      <FileText className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere] text-slate-900">
                        {mat.file_name || `Tài liệu học tập ${index + 1}`}
                      </span>
                      {mat.file_url ? (
                        <a
                          href={mat.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ui-btn ui-btn-outline shrink-0"
                        >
                          Tải xuống
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-slate-600">Chưa có tài liệu cho buổi học này.</p>
              )}
            </section>

            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Bài tập về nhà</h2>
              {session.assignments?.length ? (
                <ul className="mt-2 divide-y divide-border">
                  {session.assignments.map((assignment, index) => (
                    <li key={index} className="flex items-center gap-3 py-3">
                      <ClipboardList className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium [overflow-wrap:anywhere] text-slate-900">{assignment.title}</p>
                        {assignment.due_date && <DueDate date={assignment.due_date} />}
                      </div>
                      <Link
                        href={`/homework/${assignment.assignment_id}`}
                        className="ui-btn ui-btn-primary shrink-0"
                      >
                        Làm bài
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-slate-600">Chưa có bài tập cho buổi học này.</p>
              )}
            </section>
          </div>

          <aside className="min-w-0 space-y-5">
            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-sm text-slate-600">Giảng viên chính</h2>
              <p className="mt-1 font-semibold text-slate-900">{session.teacher || "Chưa gán giáo viên"}</p>
              <h2 className="mt-5 text-sm text-slate-600">Điểm danh</h2>
              <p
                className={`mt-1 font-semibold ${
                  session.attendance?.attended ? "text-emerald-700" : "text-slate-900"
                }`}
              >
                {session.attendance ? (session.attendance.attended ? "Có mặt" : "Vắng") : "Chưa điểm danh"}
              </p>
              {session.attendance?.comment ? (
                <>
                  <h2 className="mt-5 text-sm text-slate-600">Nhận xét của giáo viên</h2>
                  <p className="mt-1 whitespace-pre-line break-words text-slate-900">
                    {session.attendance.comment}
                  </p>
                </>
              ) : null}

            </section>
            <p className="rounded-2xl bg-primary-light p-5 text-sm leading-relaxed text-slate-800">
              Vui lòng chuẩn bị đầy đủ bài tập và xem trước tài liệu trước khi bắt đầu buổi học. Nếu
              có trục trặc về kỹ thuật, hãy liên hệ ngay với CSKH.
            </p>
          </aside>
        </div>
      )}
    </DashboardLayout>
  );
}