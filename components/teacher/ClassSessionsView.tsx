"use client";

import {
  CalendarDays,
  CalendarPlus,
  ChevronDown,
  CircleX,
  FastForward,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  UserCheck,
} from "lucide-react";
import MoreMenu from "@/components/teacher/exam/MoreMenu";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ErrorState from "@/components/dashboard/ErrorState";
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

const STATUS_META: Record<SessionStatus, { label: string; className: string }> = {
  SCHEDULED: { label: "Đã lên lịch", className: "bg-primary-light text-primary-hover" },
  COMPLETED: { label: "Hoàn thành", className: "bg-emerald-50 text-emerald-800" },
  CANCELLED: { label: "Đã hủy", className: "bg-red-50 text-red-700" },
  RESCHEDULED: { label: "Đã đổi lịch", className: "bg-amber-100 text-amber-900" },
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
      className={`focus-ring h-9 cursor-pointer rounded-lg border-0 pl-3 pr-2 text-sm font-semibold disabled:opacity-60 ${STATUS_META[status].className}`}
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

  return (
    <MoreMenu label={session.lessonPlanTitle ?? `buổi ${session.orderIndex}`}>
      <DropdownMenuItem onClick={onEdit}>
        <Pencil className="h-5 w-5" aria-hidden="true" />
        Sửa buổi học
      </DropdownMenuItem>
      {!isCancelled && (
        <DropdownMenuItem onClick={onAttendance}>
          <UserCheck className="h-5 w-5" aria-hidden="true" />
          Điểm danh
        </DropdownMenuItem>
      )}
      {!isCompleted && !isCancelled && (
        <>
          <DropdownMenuItem onClick={onReschedule}>
            <CalendarDays className="h-5 w-5" aria-hidden="true" />
            Đổi lịch
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onShift}>
            <FastForward className="h-5 w-5" aria-hidden="true" />
            Dời các buổi sau
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onCancel}>
            <CircleX className="h-5 w-5" aria-hidden="true" />
            Hủy buổi học
          </DropdownMenuItem>
        </>
      )}
      <DropdownMenuSeparator />
      <DropdownMenuItem className="text-red-700" onClick={onDelete}>
        <Trash2 className="h-5 w-5" aria-hidden="true" />
        Xóa buổi học
      </DropdownMenuItem>
    </MoreMenu>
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
    return (
      <div role="status">
        <span className="sr-only">Đang tải danh sách buổi học...</span>
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (loadError) {
    return (
      <ErrorState message={loadError} onRetry={fetchSessions} />
    );
  }

  // Empty State - First time
  if (sessions.length === 0) {
    return (
      <>
        <section className="soft-card flex flex-col items-center px-6 py-12 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary-hover">
            <CalendarDays className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-bold text-slate-900">Lớp chưa có lịch học</h2>
          <p className="mb-6 mt-1 max-w-md text-slate-600">
            {lessonPlanCount
              ? `Khóa học có ${lessonPlanCount} bài. Chọn ngày học trong tuần, hệ thống xếp lịch cho cả khóa.`
              : "Khóa học chưa có bài nào. Hãy thêm buổi học trong nội dung khóa học trước."}
          </p>
          <button type="button" onClick={() => setShowGenerateModal(true)} className="ui-btn ui-btn-primary">
            Tạo lịch học
          </button>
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
      <section>
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Buổi học ({sessions.length})</h2>
            <p className="text-sm text-slate-600">Đổi trạng thái ngay trên bảng, các thao tác khác ở nút ba chấm.</p>
          </div>

          {/* Add Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="ui-btn ui-btn-primary ui-btn-sm">
              <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
              Thêm
              <ChevronDown className="h-[18px] w-[18px]" aria-hidden="true" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setShowExtraModal(true)}>
                <CalendarPlus className="h-5 w-5" aria-hidden="true" />
                Thêm buổi bổ sung
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleRegenerate}>
                <RefreshCw className="h-5 w-5" aria-hidden="true" />
                Tạo lại lịch
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Table */}
        <div className="soft-card overflow-hidden">
          <Table className="min-w-[820px]">
            <TableHeader>
              <TableRow>
                {["Nội dung", "Ngày giờ", "Loại", "Trạng thái"].map((head) => (
                  <TableHead key={head}>{head}</TableHead>
                ))}
                <TableHead>
                  <span className="sr-only">Thao tác</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.map((session) => (
                <TableRow key={session.sessionId}>
                  <TableCell className="font-semibold text-slate-900">
                    {session.lessonPlanTitle || <span className="font-normal text-slate-600">Chưa chọn nội dung</span>}
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {session.sessionDate.slice(0, 10).split("-").reverse().join("/")}
                    <span className="block text-slate-600">
                      {formatTimeFromDB(session.startTime)}
                      {session.endTime ? ` - ${formatTimeFromDB(session.endTime)}` : ""}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {session.sessionType === "NORMAL" ? "Theo lộ trình" : "Bổ sung"}
                  </TableCell>
                  <TableCell>
                    <StatusSelect
                      status={session.status}
                      disabled={updatingStatusId === session.sessionId}
                      onChange={(status) => handleStatusChange(session, status)}
                    />
                  </TableCell>
                  <TableCell className="text-right">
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
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
