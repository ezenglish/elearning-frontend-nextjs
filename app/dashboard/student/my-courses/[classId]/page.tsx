"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getApiErrorMessage } from "@/lib/api-error";
import { studentService } from "@/services/student.service";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import Link from "next/link";
import { ArrowLeft, BookOpen, Calendar, ChevronRight, Users, Video } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import StatusBadge from "@/components/dashboard/StatusBadge";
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
      <Link
        href="/dashboard/student/my-courses"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Danh sách lớp học
      </Link>
      {loading ? (
        <div role="status" className="space-y-4">
          <span className="sr-only">Đang tải lớp học...</span>
          <Skeleton className="h-40 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={fetchClassDetail} />
      ) : classDetail ? (
        <div className="space-y-6">
          {/* Course Info Card */}
          {classDetail.course && (
            <div className="soft-card overflow-hidden">
              <div className="md:flex">
                {classDetail.course.thumbnailUrl && (
                  <div className="md:w-1/3">
                    <img
                      src={classDetail.course.thumbnailUrl}
                      alt={classDetail.course.title}
                      className="w-full h-48 md:h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-6 flex-1">
                  <h2 className="text-xl font-bold text-slate-900 mb-2">
                    {classDetail.course.title}
                  </h2>
                  {classDetail.course.shortDescription && (
                    <p className="text-gray-600 mb-4">{classDetail.course.shortDescription}</p>
                  )}
                  
                  <div className="flex flex-wrap gap-4 mb-4">
                    {classDetail.course.level && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm">
                        <BookOpen className="w-4 h-4 mr-1" />
                        {LEVEL_LABELS[classDetail.course.level] ?? classDetail.course.level}
                      </span>
                    )}
                    {classDetail.course.language && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-sm">
                        {classDetail.course.language === "en" ? "Tiếng Anh" : classDetail.course.language}
                      </span>
                    )}
                  </div>

                  {/* Teacher info */}
                  {classDetail.teacher && (
                    <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                      {classDetail.teacher.avatarUrl ? (
                        <img
                          src={classDetail.teacher.avatarUrl}
                          alt={classDetail.teacher.fullName || "Teacher"}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                          <Users className="w-5 h-5 text-gray-500" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm text-gray-500">Giảng viên</p>
                        <p className="font-medium text-gray-900">{classDetail.teacher.fullName}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <section className="soft-card grid gap-5 p-5 sm:p-6 md:grid-cols-[2fr_1fr_1fr_1fr] md:items-center">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="font-semibold text-slate-900">Tiến độ</h2>
                <p className="text-sm text-slate-600">
                  {classDetail.progress.completed}/{classDetail.progress.total} buổi
                </p>
              </div>
              <Progress
                value={classDetail.progress.percent}
                aria-label="Tiến độ lớp học"
                className="mt-3"
              />
            </div>
            <dl className="grid grid-cols-3 gap-4 md:contents">
              {[
                ["Mã lớp", classDetail.classCode],
                ["Học viên", classDetail.totalStudents],
                ["Loại lớp", classDetail.classType === "GROUP" ? "Nhóm" : "1-1"],
              ].map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-sm text-slate-600">{label}</dt>
                  <dd className="mt-0.5 break-words font-semibold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Sessions List */}
          <div className="soft-card">
            <div className="px-4 py-4 border-b border-border sm:px-6">
              <h2 className="text-lg font-bold text-slate-900">Danh sách buổi học</h2>
            </div>
            
            {classDetail.sessions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Chưa có buổi học nào được lên lịch</p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {classDetail.sessions.map((session) => {
                  return (
                    <li key={session.sessionId} className="relative flex gap-4 p-4 hover:bg-slate-50 sm:px-6">
                      <span className="w-8 shrink-0 pt-0.5 text-lg font-bold tabular-nums text-primary-hover">
                        {session.sessionNumber}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={sessionHref(session.sessionId)}
                          className="font-semibold text-slate-900 after:absolute after:inset-0 hover:text-primary-hover"
                        >
                          {session.title}
                        </Link>
                        <p className="mt-1 text-sm text-slate-600">
                          {formatDate(session.scheduledDate)}
                          {session.startTime
                            ? `, ${formatTime(session.startTime)} - ${formatTime(session.endTime)}`
                            : ""}
                          {session.room ? `, phòng ${session.room}` : ""}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
                          <StatusBadge status={session.status} />
                          {session.materialsCount > 0 ? <span>{session.materialsCount} tài liệu</span> : null}
                          {session.homeworkCount > 0 ? <span>{session.homeworkCount} bài tập</span> : null}
                        </div>
                        {session.status === "in_progress" && session.meetingUrl ? (
                          <button
                            type="button"
                            onClick={() => handleJoinClass(session.meetingUrl)}
                            className="ui-btn ui-btn-primary relative z-10 mt-3"
                          >
                            <Video className="h-4 w-4" aria-hidden="true" />
                            Tham gia
                          </button>
                        ) : null}
                      </div>
                      <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </>
  );

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={classDetail?.className || "Chi tiết lớp học"}
      subtitle={classDetail?.course?.title || undefined}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
      layout="focus"
    >
      {content}
    </DashboardLayout>
  );
}