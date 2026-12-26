"use client";

import { useCallback, useState, useEffect } from "react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { classService } from "@/services/class";
import {
  ClassSessionItem,
  CreateExtraSessionParams,
  GenerateScheduleParams,
  RescheduleParams,
  SessionStatus,
  SessionType,
  ShiftSessionsParams,
  UpdateSessionParams,
} from "@/types/class";
import GenerateScheduleModal, { type SchedulePreview } from "./GenerateScheduleModal";
import ExtraSessionModal from "./ExtraSessionModal";
import RescheduleModal from "./RescheduleModal";
import ShiftSessionsModal from "./ShiftSessionsModal";
import CancelSessionModal from "./CancelSessionModal";
import EditSessionModal from "./EditSessionModal";
import AttendanceModal from "./AttendanceModal";

// Icons
function PlusIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function ThreeDotIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1" />
      <circle cx="12" cy="5" r="1" />
      <circle cx="12" cy="19" r="1" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

const STATUS_META: Record<SessionStatus, { label: string; className: string }> = {
  SCHEDULED: { label: "Đã lên lịch", className: "bg-green-100 text-green-700" },
  COMPLETED: { label: "Hoàn thành", className: "bg-blue-100 text-blue-700" },
  CANCELLED: { label: "Đã hủy", className: "bg-red-100 text-red-700" },
  RESCHEDULED: { label: "Đã đổi lịch", className: "bg-amber-100 text-amber-700" },
};

/** The status itself is the control: choosing another one changes the session. */
function StatusSelect({
  status,
  disabled,
  onChange,
}: {
  status: SessionStatus;
  disabled: boolean;
  onChange: (status: SessionStatus) => void;
}) {
  return (
    <select
      aria-label="Trạng thái buổi học"
      value={status}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as SessionStatus)}
      className={`cursor-pointer rounded-full border-0 py-1 pl-3 pr-2 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60 ${STATUS_META[status].className}`}
    >
      {(Object.keys(STATUS_META) as SessionStatus[]).map((value) => (
        <option key={value} value={value} className="bg-white text-slate-700">
          {STATUS_META[value].label}
        </option>
      ))}
    </select>
  );
}

// Helper to format time from DB (handles UTC timezone issue)
function formatTimeFromDB(timeStr: string): string {
  // If the time is an ISO string, extract just the time portion
  // The DB stores "19:00:00" but creates Date like "1970-01-01T19:00:00.000Z"
  // When displayed in local timezone (UTC+7), 19:00 UTC becomes 02:00 local (next day)
  // So we need to parse it as UTC and format correctly
  if (timeStr.includes('T')) {
    const date = new Date(timeStr);
    // Get hours and minutes in UTC
    const hours = date.getUTCHours().toString().padStart(2, '0');
    const minutes = date.getUTCMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }
  // If it's already just a time string like "19:00", return it
  return timeStr;
}

// Time with Duration Component
function TimeWithDuration({ startTime, endTime }: { startTime: string; endTime?: string | null }) {
  const start = formatTimeFromDB(startTime);
  const end = endTime ? formatTimeFromDB(endTime) : null;
  
  // Calculate duration in hours
  const calculateDuration = () => {
    if (!end) return null;
    
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    
    const diffMinutes = Math.abs(endMinutes - startMinutes);
    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;
    
    if (hours === 0) return `${minutes}p`;
    if (minutes === 0) return `${hours}h`;
    return `${hours}h${minutes}p`;
  };
  
  const duration = calculateDuration();
  
  return (
    <span className="group relative cursor-default">
      {start}{end ? ` - ${end}` : ''}
      {duration && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block px-2 py-1 text-xs bg-slate-700 text-white rounded whitespace-nowrap z-10">
          {duration}
        </span>
      )}
    </span>
  );
}

// Session Type Badge
function SessionTypeBadge({ type }: { type: SessionType }) {
  if (type === "NORMAL") {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-slate-500">
        📘 Theo lộ trình
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs text-amber-600">
      ⭐ Bổ sung
    </span>
  );
}

// Session Menu Component
function SessionMenu({
  session,
  onEdit,
  onAttendance,
  onReschedule,
  onCancel,
  onShift,
  onDelete,
}: {
  session: ClassSessionItem;
  onEdit: () => void;
  onAttendance: () => void;
  onReschedule: () => void;
  onCancel: () => void;
  onShift: () => void;
  onDelete: () => void;
}) {
  const isCompleted = session.status === "COMPLETED";
  const isCancelled = session.status === "CANCELLED";
  const itemClass =
    "w-full rounded-lg px-4 py-2 text-slate-700 hover:bg-slate-50 focus:bg-slate-50";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Mở thao tác buổi học"
        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        <ThreeDotIcon />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-48 rounded-lg p-1">
        <DropdownMenuItem className={itemClass} onClick={onEdit}>
          ✏️ Chỉnh sửa
        </DropdownMenuItem>

        {!isCancelled && (
          <DropdownMenuItem className={itemClass} onClick={onAttendance}>
            📋 Điểm danh
          </DropdownMenuItem>
        )}

        {!isCompleted && !isCancelled && (
          <>
            <DropdownMenuItem className={itemClass} onClick={onReschedule}>
              📅 Đổi lịch
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} onClick={onCancel}>
              ❌ Hủy buổi
            </DropdownMenuItem>
            <DropdownMenuItem className={itemClass} onClick={onShift}>
              ⏩ Dời các buổi sau
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator className="my-1 border-slate-100 bg-slate-100" />

        <DropdownMenuItem
          className="w-full rounded-lg px-4 py-2 text-red-600 hover:bg-red-50 focus:bg-red-50 focus:text-red-700"
          onClick={onDelete}
        >
          🗑️ Xóa buổi
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Props
interface ClassSessionsViewProps {
  classId: string;
  lessonPlanCount?: number;
}

export default function ClassSessionsView({ classId, lessonPlanCount = 0 }: ClassSessionsViewProps) {
  const confirm = useConfirm();
  const [sessions, setSessions] = useState<ClassSessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Modal states
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showExtraModal, setShowExtraModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [schedulePreview, setSchedulePreview] = useState<SchedulePreview | null>(null);

  // Selected session for actions
  const [selectedSession, setSelectedSession] = useState<ClassSessionItem | null>(null);

  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);
  const [attendanceSession, setAttendanceSession] = useState<ClassSessionItem | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");
      const response = await classService.getSessions(classId, { limit: 1000 });
      // Handle paginated response
      setSessions(response.data || response);
    } catch (error) {
      console.error("Failed to fetch sessions", error);
      setLoadError(
        getApiErrorMessage(
          error,
          "Không thể tải danh sách buổi học. Vui lòng thử lại."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Generate Schedule
  const handleGenerateSchedule = async (data: GenerateScheduleParams) => {
    await classService.generateSchedule(classId, data);
    notify.success("Sinh lịch học thành công.");
    fetchSessions();
  };

  const handlePreviewSchedule = async (data: GenerateScheduleParams) => {
    const preview = await classService.previewSchedule(classId, data);
    setSchedulePreview(preview);
    return preview;
  };

  const handleConfirmRegenerate = async (
    data: GenerateScheduleParams,
    fingerprint: string,
  ) => {
    await classService.regenerateSchedule(classId, { ...data, fingerprint });
    setSchedulePreview(null);
    notify.success("Điều chỉnh lịch học thành công.");
    fetchSessions();
  };

  // Create Extra Session
  const handleCreateExtraSession = async (data: CreateExtraSessionParams) => {
    await classService.createExtraSession(classId, data);
    notify.success("Đã tạo buổi bổ sung.");
    fetchSessions();
  };

  // Reschedule Session
  const handleReschedule = async (data: RescheduleParams) => {
    if (!selectedSession) return;
    await classService.rescheduleSession(selectedSession.sessionId, data);
    notify.success("Đổi lịch buổi học thành công.");
    fetchSessions();
  };

  // Status dropdown. Cancelling and rescheduling need more input first.
  const handleStatusChange = async (session: ClassSessionItem, status: SessionStatus) => {
    setSelectedSession(session);
    if (status === "CANCELLED") {
      setShowCancelModal(true);
      return;
    }
    if (status === "RESCHEDULED") {
      setShowRescheduleModal(true);
      return;
    }
    setUpdatingStatusId(session.sessionId);
    try {
      await classService.updateSessionStatus(session.sessionId, status);
      setSessions((prev) =>
        prev.map((item) => (item.sessionId === session.sessionId ? { ...item, status } : item))
      );
      notify.success(`Đã chuyển trạng thái sang "${STATUS_META[status].label}".`);
    } catch (error) {
      notify.error(
        getApiErrorMessage(
          error,
          "Không thể cập nhật trạng thái buổi học. Vui lòng thử lại."
        )
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Cancel Session
  const handleCancel = async (reason: string) => {
    if (!selectedSession) return;
    await classService.cancelSession(selectedSession.sessionId, reason);
    notify.success("Đã hủy buổi học.");
    fetchSessions();
  };

  // Shift Sessions
  const handleShift = async (data: ShiftSessionsParams) => {
    if (!selectedSession) return;
    await classService.shiftFutureSessions(selectedSession.sessionId, data);
    notify.success(
      data.days ? `Đã dời lịch ${data.days} ngày.` : `Đã dời lịch ${data.hours} giờ.`
    );
    fetchSessions();
  };

  // Update Session
  const handleUpdateSession = async (data: UpdateSessionParams) => {
    if (!selectedSession) return;
    await classService.updateSession(selectedSession.sessionId, data);
    notify.success("Cập nhật buổi học thành công.");
    fetchSessions();
  };

  // Delete Session
  const handleDelete = async (sessionId: string) => {
    const target = sessions.find((session) => session.sessionId === sessionId);
    const confirmed = await confirm({
      title: "Xóa buổi học?",
      description: `Bạn có chắc chắn muốn xóa ${
        target ? `buổi ${target.orderIndex}` : "buổi học này"
      }? Hành động này không thể hoàn tác.`,
      confirmLabel: "Xóa buổi học",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await classService.deleteSession(sessionId);
      fetchSessions();
      notify.success("Đã hủy buổi học khỏi lịch lớp.");
    } catch (error) {
      console.error("Failed to delete session", error);
      notify.error(
        getApiErrorMessage(error, "Xóa buổi học thất bại. Vui lòng thử lại.")
      );
    }
  };

  // Regenerate Schedule (with confirmation)
  const handleRegenerate = async () => {
    setSchedulePreview(null);
    setShowGenerateModal(true);
  };

  if (loading) {
    return <div className="p-6 text-center text-sm text-slate-500">Đang tải danh sách buổi học...</div>;
  }

  if (loadError) {
    return (
      <section className="soft-card p-6">
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={fetchSessions}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      </section>
    );
  }

  // Empty State - First time
  if (sessions.length === 0) {
    return (
      <>
        <section className="soft-card p-6">
          <div className="py-8 text-center">
            <div className="mx-auto mb-4 text-slate-300">
              <CalendarIcon />
            </div>
            <h3 className="mb-2 text-lg font-semibold text-slate-900">Bạn chưa tạo lịch học.</h3>
            <p className="mb-6 text-sm text-slate-500">
              Lộ trình khóa học có {lessonPlanCount} Lesson Plan.
            </p>
            <button
              onClick={() => setShowGenerateModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-base font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
            >
              <CalendarIcon />
              Tạo lịch học
            </button>
          </div>
        </section>

        <GenerateScheduleModal
          isOpen={showGenerateModal}
          onClose={() => setShowGenerateModal(false)}
          onGenerate={handleGenerateSchedule}
          lessonPlanCount={lessonPlanCount}
        />
      </>
    );
  }

  // Session List
  return (
    <>
      <section className="soft-card p-6">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Buổi học ({sessions.length})</h2>
            <p className="text-sm text-slate-500">Quản lý lịch học và điểm danh cho lớp.</p>
          </div>

          {/* Add Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700">
              <PlusIcon />
              Thêm
              <ChevronDownIcon />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48 rounded-lg p-1">
              <DropdownMenuItem
                className="w-full rounded-lg px-4 py-2 text-slate-700 hover:bg-slate-50 focus:bg-slate-50"
                onClick={handleRegenerate}
              >
                🔄 Generate lại lịch
              </DropdownMenuItem>
              <DropdownMenuItem
                className="w-full rounded-lg px-4 py-2 text-slate-700 hover:bg-slate-50 focus:bg-slate-50"
                onClick={() => setShowExtraModal(true)}
              >
                ⭐ Thêm buổi bổ sung
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 rounded-tl-xl font-semibold">Ngày</th>
                <th className="px-4 py-3 font-semibold">Giờ</th>
                <th className="px-4 py-3 font-semibold">Nội dung</th>
                <th className="px-4 py-3 font-semibold">Loại</th>
                <th className="px-4 py-3 font-semibold">Trạng thái</th>
                <th className="px-4 py-3 rounded-tr-xl font-semibold text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.sessionId} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-4 py-4 font-medium text-slate-900">
                    {new Date(session.sessionDate).toLocaleDateString("vi-VN")}
                  </td>
                  <td className="px-4 py-4">
                    <TimeWithDuration 
                      startTime={session.startTime} 
                      endTime={session.endTime} 
                    />
                  </td>
                  <td className="px-4 py-4">
                    {session.lessonPlanTitle || <span className="text-slate-400 italic">Chưa chọn nội dung</span>}
                  </td>
                  <td className="px-4 py-4">
                    <SessionTypeBadge type={session.sessionType} />
                  </td>
                  <td className="px-4 py-4">
                    <StatusSelect
                      status={session.status}
                      disabled={updatingStatusId === session.sessionId}
                      onChange={(status) => handleStatusChange(session, status)}
                    />
                  </td>
                  <td className="px-4 py-4 text-right">
                    <SessionMenu
                      session={session}
                      onAttendance={() => setAttendanceSession(session)}
                      onEdit={() => {
                        setSelectedSession(session);
                        setShowEditModal(true);
                      }}
                      onReschedule={() => {
                        setSelectedSession(session);
                        setShowRescheduleModal(true);
                      }}
                      onCancel={() => {
                        setSelectedSession(session);
                        setShowCancelModal(true);
                      }}
                      onShift={() => {
                        setSelectedSession(session);
                        setShowShiftModal(true);
                      }}
                      onDelete={() => handleDelete(session.sessionId)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modals */}
      <GenerateScheduleModal
        isOpen={showGenerateModal}
        onClose={() => {
          setShowGenerateModal(false);
          setSchedulePreview(null);
        }}
        onGenerate={handleGenerateSchedule}
        lessonPlanCount={lessonPlanCount}
        mode="regenerate"
        onPreview={handlePreviewSchedule}
        preview={schedulePreview}
        onConfirmRegenerate={handleConfirmRegenerate}
      />

      <ExtraSessionModal
        isOpen={showExtraModal}
        onClose={() => setShowExtraModal(false)}
        onCreate={handleCreateExtraSession}
      />

      <RescheduleModal
        isOpen={showRescheduleModal}
        onClose={() => setShowRescheduleModal(false)}
        onReschedule={handleReschedule}
        sessionInfo={selectedSession ? {
          orderIndex: selectedSession.orderIndex,
          lessonPlanTitle: selectedSession.lessonPlanTitle,
        } : undefined}
      />

      <ShiftSessionsModal
        isOpen={showShiftModal}
        onClose={() => setShowShiftModal(false)}
        onShift={handleShift}
        sessionInfo={selectedSession ? {
          orderIndex: selectedSession.orderIndex,
          lessonPlanTitle: selectedSession.lessonPlanTitle,
        } : undefined}
        totalSessions={
          sessions.filter(
            (s) =>
              selectedSession &&
              s.sessionDate > selectedSession.sessionDate &&
              s.status !== "COMPLETED" &&
              s.status !== "CANCELLED"
          ).length
        }
      />

      <CancelSessionModal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onCancel={handleCancel}
        sessionInfo={selectedSession ? {
          orderIndex: selectedSession.orderIndex,
          lessonPlanTitle: selectedSession.lessonPlanTitle,
        } : undefined}
      />

      <EditSessionModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onUpdate={handleUpdateSession}
        session={selectedSession}
      />

      {attendanceSession && (
        <AttendanceModal
          session={attendanceSession}
          onClose={() => setAttendanceSession(null)}
        />
      )}
    </>
  );
}
