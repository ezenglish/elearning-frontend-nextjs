"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/lib/api-error";
import { studentService } from "@/services/student.service";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import {
  BookOpen,
  Calendar,
  Clock,
  Users,
  FileText,
  ClipboardList,
  Video,
  ChevronRight,
  ArrowLeft,
  MapPin,
  CheckCircle,
  XCircle,
} from "lucide-react";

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
  const router = useRouter();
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

  const handleSessionClick = (sessionId: string) => {
    router.push(`/dashboard/student/schedule/session/${sessionId}`);
  };

  const handleJoinClass = (meetingUrl: string | null) => {
    if (meetingUrl) {
      window.open(meetingUrl, "_blank");
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
      completed: { bg: "bg-green-100 text-green-800", text: "Đã hoàn thành", icon: <CheckCircle className="w-4 h-4" /> },
      scheduled: { bg: "bg-blue-100 text-blue-800", text: "Đã lên lịch", icon: <Clock className="w-4 h-4" /> },
      cancelled: { bg: "bg-red-100 text-red-800", text: "Đã hủy", icon: <XCircle className="w-4 h-4" /> },
      in_progress: { bg: "bg-yellow-100 text-yellow-800", text: "Đang diễn ra", icon: <Video className="w-4 h-4" /> },
    };
    return statusConfig[status] || statusConfig.scheduled;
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
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <XCircle className="w-16 h-16 text-red-500 mb-4" />
          <p role="alert" className="text-red-600 text-lg font-medium">{error}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={fetchClassDetail}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Thử lại
            </button>
            <button
              onClick={() => router.push("/dashboard/student/my-courses")}
              className="px-4 py-2 border border-slate-300 bg-white text-slate-700 rounded-lg hover:bg-slate-50 transition"
            >
              Quay lại danh sách lớp học
            </button>
          </div>
        </div>
      ) : classDetail ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/dashboard/student/my-courses")}
              className="p-2 hover:bg-gray-100 rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{classDetail.className}</h1>
              <p className="text-gray-500">Mã lớp: {classDetail.classCode}</p>
            </div>
          </div>

          {/* Course Info Card */}
          {classDetail.course && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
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
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">
                    {classDetail.course.title}
                  </h2>
                  {classDetail.course.shortDescription && (
                    <p className="text-gray-600 mb-4">{classDetail.course.shortDescription}</p>
                  )}
                  
                  <div className="flex flex-wrap gap-4 mb-4">
                    {classDetail.course.level && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm">
                        <BookOpen className="w-4 h-4 mr-1" />
                        {classDetail.course.level}
                      </span>
                    )}
                    {classDetail.course.language && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-sm">
                        {classDetail.course.language}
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

          {/* Progress & Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-500 text-sm">Tiến độ</span>
                <span className="text-2xl font-bold text-blue-600">{classDetail.progress.percent}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${classDetail.progress.percent}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {classDetail.progress.completed}/{classDetail.progress.total} buổi đã hoàn thành
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Calendar className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Tổng số buổi</p>
                  <p className="text-xl font-bold text-gray-900">{classDetail.sessions.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Học viên</p>
                  <p className="text-xl font-bold text-gray-900">{classDetail.totalStudents}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <BookOpen className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Loại lớp</p>
                  <p className="text-xl font-bold text-gray-900">
                    {classDetail.classType === "GROUP" ? "Nhóm" : "1-1"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Sessions List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Danh sách buổi học</h3>
            </div>
            
            {classDetail.sessions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Chưa có buổi học nào được lên lịch</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {classDetail.sessions.map((session) => {
                  const statusBadge = getStatusBadge(session.status);
                  return (
                    <div
                      key={session.sessionId}
                      onClick={() => handleSessionClick(session.sessionId)}
                      className="p-4 hover:bg-gray-50 cursor-pointer transition group"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-blue-600 font-bold">{session.sessionNumber}</span>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 group-hover:text-blue-600 transition">
                              {session.title}
                            </h4>
                            
                            <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {formatDate(session.scheduledDate)}
                              </span>
                              {session.startTime && (
                                <span className="flex items-center gap-1">
                                  <Clock className="w-4 h-4" />
                                  {formatTime(session.startTime)} - {formatTime(session.endTime)}
                                </span>
                              )}
                              {session.room && (
                                <span className="flex items-center gap-1">
                                  <MapPin className="w-4 h-4" />
                                  {session.room}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-4 mt-3">
                              <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${statusBadge.bg}`}>
                                {statusBadge.icon}
                                {statusBadge.text}
                              </span>
                              
                              {session.materialsCount > 0 && (
                                <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                                  <FileText className="w-4 h-4" />
                                  {session.materialsCount} tài liệu
                                </span>
                              )}
                              
                              {session.homeworkCount > 0 && (
                                <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                                  <ClipboardList className="w-4 h-4" />
                                  {session.homeworkCount} bài tập
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {session.status === "in_progress" && session.meetingUrl && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleJoinClass(session.meetingUrl);
                              }}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                            >
                              <Video className="w-4 h-4" />
                              Tham gia
                            </button>
                          )}
                          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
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