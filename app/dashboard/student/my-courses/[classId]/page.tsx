"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getApiErrorMessage } from "@/lib/api-error";
import { studentService } from "@/services/student.service";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TONES } from "@/constants/tones";
import Link from "next/link";
import { Calendar, Check, ChevronRight, Video } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { statusLabel } from "@/components/dashboard/StatusBadge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Cơ bản",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
};

const sessionHref = (sessionId: string) => `/dashboard/student/schedule/session/${sessionId}`;

interface ClassSession {
  sessionId: string;
  sessionNumber: number;
  title: string;
  content: string | null;
  scheduledDate: string;
  startTime: string | null;
  endTime: string | null;
  status: string;
  meetingUrl: string | null;
  room: string | null;
  materialsCount: number;
  homeworkCount: number;
}

interface ClassDetail {
  classId: string;
  className: string;
  classCode: string;
  classType: string;
  status: string;
  maxStudents: number | null;
  totalStudents: number;
  course: {
    courseId: string;
    title: string;
    description: string | null;
    shortDescription: string | null;
    thumbnailUrl: string | null;
    level: string | null;
    language: string | null;
    price: number | null;
  } | null;
  teacher: {
    userId: string;
    fullName: string | null;
    avatarUrl: string | null;
  } | null;
  sessions: ClassSession[];
  progress: {
    completed: number;
    total: number;
    percent: number;
  };
}

export default function ClassDetailPage() {
  const params = useParams();
  const classId = params.classId as string;

  const [classDetail, setClassDetail] = useState<ClassDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClassDetail = useCallback(async () => {
    if (!classId) return;
    try {
      setLoading(true);
      setError(null);
      const data = await studentService.getClassDetail(classId);
      if (!data) {
        setError("Bạn không có quyền xem lớp học này hoặc lớp học không tồn tại.");
      } else {
        setClassDetail(data);
      }
    } catch (err) {
      console.error("Error fetching class detail:", err);
      setError(
        getApiErrorMessage(err, "Không thể tải thông tin lớp học. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    fetchClassDetail();
  }, [fetchClassDetail]);


  const handleJoinClass = (meetingUrl: string | null) => {
    if (meetingUrl) {
      window.open(meetingUrl, "_blank");
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return "--/--/----";
    const date = new Date(dateStr);
    return date.toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatTime = (time: string | null) => {
    if (!time) return "--:--";
    return time.substring(0, 5);
  };

  const content = (
    <>
      {loading ? (
        <div role="status" className="space-y-4">
          <span className="sr-only">Đang tải lớp học...</span>
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchClassDetail} />
      ) : classDetail ? (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_368px]">
          <section className="soft-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Danh sách buổi học</h2>
            {classDetail.sessions.length === 0 ? (
              <div className="py-10 text-center text-slate-600">
                <Calendar className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
                <p className="mt-3">Chưa có buổi học nào được lên lịch.</p>
              </div>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {classDetail.sessions.map((session) => {
                  const status = session.status?.toLowerCase();
                  const done = status === "completed";
                  const extras = [
                    session.materialsCount > 0 ? `${session.materialsCount} tài liệu` : "",
                    session.homeworkCount > 0 ? `${session.homeworkCount} bài tập` : "",
                  ].filter(Boolean);
                  return (
                    <li key={session.sessionId} className="group relative flex items-center gap-4 py-3.5">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
                          done ? "bg-emerald-100 text-emerald-700" : "bg-primary-light text-primary-hover"
                        }`}
                      >
                        {done ? <Check className="h-5 w-5" aria-label="Đã học" /> : session.sessionNumber}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={sessionHref(session.sessionId)}
                          className="font-semibold text-slate-900 after:absolute after:inset-0 group-hover:text-primary-hover"
                        >
                          {session.title}
                        </Link>
                        <p className="text-sm text-slate-600">
                          {formatDate(session.scheduledDate)}
                          {session.startTime ? `, ${formatTime(session.startTime)}` : ""}
                          {session.room ? `, phòng ${session.room}` : ""}
                          {status === "cancelled" || status === "in_progress" || status === "rescheduled"
                            ? `, ${statusLabel(session.status).toLowerCase()}`
                            : ""}
                          {extras.length ? `. ${extras.join(", ")}` : ""}
                        </p>
                      </div>
                      {status === "in_progress" && session.meetingUrl ? (
                        <button
                          type="button"
                          onClick={() => handleJoinClass(session.meetingUrl)}
                          className="ui-btn ui-btn-primary ui-btn-sm relative z-10"
                        >
                          <Video className="h-4 w-4" aria-hidden="true" />
                          Tham gia
                        </button>
                      ) : (
                        <ChevronRight className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <aside className="space-y-5">
            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Tiến độ</h2>
              <p className="mb-3 mt-3 text-[1.25rem] font-bold leading-7 tabular-nums text-slate-900">
                {classDetail.progress.completed}/{classDetail.progress.total} buổi
              </p>
              <Progress data-tone={TONES.class} value={classDetail.progress.percent} aria-label="Tiến độ lớp học" />
            </section>
            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Thông tin lớp</h2>
              <dl className="mt-4 space-y-3">
                {[
                  ["Giảng viên", classDetail.teacher?.fullName ?? "Chưa xếp"],
                  ["Mã lớp", classDetail.classCode],
                  ["Học viên", classDetail.totalStudents],
                  ["Loại lớp", classDetail.classType === "GROUP" ? "Nhóm" : "1-1"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-slate-600">{label}</dt>
                    <dd className="min-w-0 break-words text-right font-semibold text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
              {classDetail.course?.shortDescription ? (
                <p className="mt-4 border-t border-border pt-4 text-sm text-slate-600">{classDetail.course.shortDescription}</p>
              ) : null}
            </section>
          </aside>
        </div>
      ) : null}
    </>
  );

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={classDetail?.className || "Chi tiết lớp học"}
      subtitle={
        [classDetail?.course?.title, LEVEL_LABELS[classDetail?.course?.level ?? ""]].filter(Boolean).join(", ") || undefined
      }
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
      back={{ label: "Danh sách lớp học", href: "/dashboard/student/my-courses" }}
    >
      {content}
    </DashboardLayout>
  );
}