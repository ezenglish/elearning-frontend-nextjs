"use client";

import { useState, useEffect, use, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { studentService } from "@/services/student.service";

import { ClipboardList, FileText, Video } from "lucide-react";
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
      title={session?.lesson || "Chi tiết buổi học"}
      subtitle={session ? `${session.class}, ${session.course}` : undefined}
      back={{ label: "Quay lại", onClick: () => router.back() }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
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
        <div className="space-y-5">
          <section className="flex flex-col gap-5 rounded-[20px] bg-blue-950 p-5 text-white sm:px-8 sm:py-7 lg:flex-row lg:items-center">
            <div className="min-w-0 flex-1">
              <h2 className="text-[1.375rem] font-bold leading-8 first-letter:uppercase sm:text-[1.75rem] sm:leading-9">
                {new Date(session.date).toLocaleDateString("vi-VN", {
                  weekday: "long",
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })}
                {session.startTime && session.endTime ? `, ${formatTimeRange(session.startTime, session.endTime)}` : ""}
              </h2>
              <p className="mt-1 text-blue-100">
                {session.room ? `Phòng ${session.room}` : "Chưa xếp phòng"}
                {session.meetingUrl ? " hoặc học trực tuyến" : ". Chưa có link học trực tuyến"}
              </p>
              <div className="mt-3">
                <StatusBadge status={session.status || "scheduled"} />
              </div>
            </div>
            {session.meetingUrl ? (
              <a href={session.meetingUrl} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary">
                <Video className="h-5 w-5" aria-hidden="true" />
                Tham gia lớp trực tuyến
              </a>
            ) : null}
          </section>

          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_368px]">
          <div className="flex min-w-0 flex-col gap-5">
            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Bài tập về nhà</h2>
              {session.assignments?.length ? (
                <ul className="mt-2 divide-y divide-border">
                  {session.assignments.map((assignment, index) => (
                    <li key={index} className="flex items-center gap-3 py-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary-hover">
                        <ClipboardList className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium [overflow-wrap:anywhere] text-slate-900">{assignment.title}</p>
                        {assignment.due_date && <DueDate date={assignment.due_date} />}
                      </div>
                      <Link
                        href={`/homework/${assignment.assignment_id}`}
                        className="ui-btn ui-btn-primary ui-btn-sm shrink-0"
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

            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Tài liệu buổi học</h2>
              {session.materials?.length ? (
                <ul className="mt-2 divide-y divide-border">
                  {session.materials.map((mat, index) => (
                    <li key={index} className="flex items-center gap-3 py-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary-hover">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere] text-slate-900">
                        {mat.file_name || `Tài liệu học tập ${index + 1}`}
                      </span>
                      {mat.file_url ? (
                        <a
                          href={mat.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ui-btn ui-btn-outline ui-btn-sm shrink-0"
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
          </div>

          <aside className="min-w-0 space-y-5">
            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Giảng viên</h2>
              <p className="mt-3 font-semibold text-slate-900">{session.teacher || "Chưa xếp giáo viên"}</p>
            </section>
            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Điểm danh</h2>
              <p className="mt-3">
                {!session.attendance ? (
                  <span className="ui-badge bg-slate-100 text-slate-700">Chưa điểm danh</span>
                ) : session.attendance.attended ? (
                  <span className="ui-badge bg-emerald-100 text-emerald-700">Có mặt</span>
                ) : (
                  <span className="ui-badge bg-red-100 text-red-700">Vắng</span>
                )}
              </p>
            </section>
            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Nhận xét của giáo viên</h2>
              <p className="mt-3 whitespace-pre-line break-words text-slate-600">
                {session.attendance?.comment || "Nhận xét sẽ hiện ở đây sau buổi học."}
              </p>
            </section>
          </aside>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}