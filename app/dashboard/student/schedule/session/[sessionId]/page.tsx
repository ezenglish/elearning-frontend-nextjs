"use client";

import { useState, useEffect, use, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { studentService } from "@/services/student.service";

// ── Icons ──────────────────────────────────────────────
function ArrowLeftIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  );
}

function VideoIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m22 8-6 4 6 4V8Z"/><rect width="14" height="12" x="2" y="6" rx="2" ry="2"/>
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>
    </svg>
  );
}

function FileTextIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/>
    </svg>
  );
}

function PenToolIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 5 5"/><path d="m8.5 8.5 7 7"/>
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  );
}

function XCircleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
    </svg>
  );
}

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
      <div className="mb-6">
        <button 
          onClick={() => router.back()} 
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
        >
          <ArrowLeftIcon />
          Quay lại lịch học
        </button>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center text-slate-500">
          Đang tải thông tin...
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={fetchDetail}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      ) : !session ? (
        <div className="flex h-64 items-center justify-center text-red-500">
          Không tìm thấy buổi học.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">{session.lesson || "Chưa có tiêu đề bài học"}</h2>
              <div className="text-slate-500 mb-8 font-semibold">
                {session.class} — {session.course}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-4">
                <div className="flex items-center text-slate-700">
                  <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 mr-4">
                    <CalendarIcon />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Ngày học</p>
                    <p className="font-semibold text-slate-900">{new Date(session.date).toLocaleDateString("vi-VN")}</p>
                  </div>
                </div>
                <div className="flex items-center text-slate-700">
                  <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 mr-4">
                    <ClockIcon />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Thời gian</p>
                    <p className="font-semibold text-slate-900">
                      {session.startTime ? session.startTime.substring(0, 5) : "--:--"} - {session.endTime ? session.endTime.substring(0, 5) : "--:--"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center text-slate-700">
                  <div className="h-10 w-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 mr-4">
                    <MapPinIcon />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Địa điểm / Phòng</p>
                    <p className="font-semibold text-slate-900">{session.room || "Chưa xếp phòng"}</p>
                  </div>
                </div>
                <div className="flex items-center text-slate-700">
                  <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 mr-4">
                    <VideoIcon />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Trạng thái</p>
                    <p className="font-bold text-emerald-600 uppercase text-xs tracking-widest">{session.status || "scheduled"}</p>
                  </div>
                </div>
              </div>

              <div className="mt-10 border-t border-slate-100 pt-8">
                {session.meetingUrl ? (
                  <button
                    onClick={() => window.open(session.meetingUrl as string, "_blank")}
                    className="flex items-center justify-center gap-3 rounded-xl bg-[#2B6BF3] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition-all hover:bg-blue-600 active:scale-95"
                  >
                    <VideoIcon /> Tham gia lớp học trực tuyến
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-3 rounded-xl bg-slate-100 px-8 py-3.5 text-sm font-bold text-slate-400">
                    Chưa có link học trực tuyến
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                  <FileTextIcon />
                </div>
                Tài liệu buổi học
              </h3>
              {session.materials && session.materials.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {session.materials.map((mat, index) => (
                    <div key={index} className="flex items-center justify-between group bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 p-4 rounded-xl transition-all">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center text-slate-400 border border-slate-100 group-hover:text-indigo-500 group-hover:border-indigo-100 transition-colors">
                          <FileTextIcon />
                        </div>
                        <span className="text-slate-700 font-bold text-sm truncate max-w-[200px] sm:max-w-md">
                          {mat.file_name || `Tài liệu học tập ${index + 1}`}
                        </span>
                      </div>
                      {mat.file_url && (
                        <button 
                          onClick={() => window.open(mat.file_url, "_blank")}
                          className="text-xs font-bold text-[#2B6BF3] hover:underline"
                        >
                          TẢI XUỐNG
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                   <p className="text-slate-400 font-medium">Chưa có tài liệu cho buổi học này.</p>
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                  <PenToolIcon />
                </div>
                Bài tập về nhà
              </h3>
              {session.assignments && session.assignments.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {session.assignments.map((assignment, index) => (
                    <div key={index} className="flex items-center justify-between group bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 p-4 rounded-xl transition-all">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-white flex items-center justify-center text-slate-400 border border-slate-100 group-hover:text-emerald-500 group-hover:border-emerald-100 transition-colors">
                          <PenToolIcon />
                        </div>
                        <span className="text-slate-700 font-bold text-sm">
                          {assignment.title}
                        </span>
                      </div>
                      <Link
                        href={`/homework/${assignment.assignment_id}`}
                        className="rounded-lg bg-white border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-600 transition-all shadow-sm"
                      >
                        LÀM BÀI
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                  <p className="text-slate-400 font-medium">Chưa có bài tập cho buổi học này.</p>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-5">Giảng viên</h3>
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-xl font-bold text-white shadow-lg shadow-blue-500/20">
                  {session.teacher?.charAt(0) || "T"}
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">{session.teacher || "Chưa gán giáo viên"}</p>
                  <p className="text-xs font-bold text-blue-500 uppercase tracking-wide">Giảng viên chính</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-5">Điểm danh</h3>
              <div className="flex items-center gap-4">
                <div className={`h-12 w-12 rounded-2xl flex items-center justify-center shadow-sm ${
                  session.attendance?.attended 
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-100" 
                    : "bg-slate-50 text-slate-400 border border-slate-100"
                }`}>
                  {session.attendance?.attended ? <CheckCircleIcon /> : <XCircleIcon />}
                </div>
                <div>
                  <p className={`font-bold ${session.attendance?.attended ? "text-emerald-600" : "text-slate-500"}`}>
                    {session.attendance?.attended ? "Đã tham gia" : "Vắng mặt / Chưa học"}
                  </p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Cập nhật lúc {session.attendance?.updated_at ? new Date(session.attendance.updated_at).toLocaleTimeString("vi-VN") : "---"}</p>
                </div>
              </div>
            </div>

            <div className="bg-indigo-600 p-6 rounded-2xl shadow-xl shadow-indigo-200 text-white relative overflow-hidden">
               <div className="relative z-10">
                 <h4 className="font-bold mb-2">Lưu ý cho học viên</h4>
                 <p className="text-indigo-100 text-xs leading-relaxed font-medium">
                   Vui lòng chuẩn bị đầy đủ bài tập và xem trước tài liệu trước khi bắt đầu buổi học. Nếu có trục trặc về kỹ thuật, hãy liên hệ ngay với CSKH.
                 </p>
               </div>
               <div className="absolute -right-4 -bottom-4 h-24 w-24 bg-white/10 rounded-full blur-2xl" />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}