"use client";

import { useState, useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { classService } from "@/services/class";
import { ClassSessionItem, SessionStatus, SessionType } from "@/types/class";
import GenerateScheduleModal from "./GenerateScheduleModal";
import ExtraSessionModal from "./ExtraSessionModal";
import RescheduleModal from "./RescheduleModal";
import ShiftSessionsModal from "./ShiftSessionsModal";
import CancelSessionModal from "./CancelSessionModal";
import EditSessionModal from "./EditSessionModal";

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

// Status Badge Component
function StatusBadge({ status }: { status: SessionStatus }) {
  const config: Record<SessionStatus, { bg: string; text: string; label: string }> = {
    SCHEDULED: { bg: "bg-green-100", text: "text-green-700", label: "Đã lên lịch" },
    COMPLETED: { bg: "bg-blue-100", text: "text-blue-700", label: "Hoàn thành" },
    CANCELLED: { bg: "bg-red-100", text: "text-red-700", label: "Đã hủy" },
    RESCHEDULED: { bg: "bg-amber-100", text: "text-amber-700", label: "Đã đổi lịch" },
  };
  const { bg, text, label } = config[status] || config.SCHEDULED;

  return (
    <Badge variant="outline" className={`font-medium ${bg} ${text} border-transparent`}>
      {label}
    </Badge>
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
  onReschedule,
  onComplete,
  onCancel,
  onShift,
  onDelete,
}: {
  session: ClassSessionItem;
  onEdit: () => void;
  onReschedule: () => void;
  onComplete: () => void;
  onCancel: () => void;
  onShift: () => void;
  onDelete: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isCompleted = session.status === "COMPLETED";
  const isCancelled = session.status === "CANCELLED";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
      >
        <ThreeDotIcon />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-10 mt-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          <button
            onClick={() => {
              setIsOpen(false);
              onEdit();
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
          >
            ✏️ Chỉnh sửa
          </button>
          
          {!isCompleted && !isCancelled && (
            <>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onReschedule();
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                📅 Đổi lịch
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onComplete();
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                ✅ Đánh dấu hoàn thành
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onCancel();
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                ❌ Hủy buổi
              </button>
              <button
                onClick={() => {
                  setIsOpen(false);
                  onShift();
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                ⏩ Dời các buổi sau
              </button>
            </>
          )}

          <hr className="my-1 border-slate-100" />
          
          <button
            onClick={() => {
              setIsOpen(false);
              onDelete();
            }}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
          >
            🗑️ Xóa buổi
          </button>
        </div>
      )}
    </div>
  );
}

// Props
interface ClassSessionsViewProps {
  classId: string;
  lessonPlanCount?: number;
}

export default function ClassSessionsView({ classId, lessonPlanCount = 0 }: ClassSessionsViewProps) {
  const [sessions, setSessions] = useState<ClassSessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDropdown, setShowAddDropdown] = useState(false);

  // Modal states
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [showExtraModal, setShowExtraModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Selected session for actions
  const [selectedSession, setSelectedSession] = useState<ClassSessionItem | null>(null);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await classService.getSessions(classId);
      // Handle paginated response
      setSessions(response.data || response);
    } catch (error) {
      console.error("Failed to fetch sessions", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [classId]);

  // Generate Schedule
  const handleGenerateSchedule = async (data: any) => {
    await classService.generateSchedule(classId, data);
    fetchSessions();
  };

  // Create Extra Session
  const handleCreateExtraSession = async (data: any) => {
    await classService.createExtraSession(classId, data);
    fetchSessions();
  };

  // Reschedule Session
  const handleReschedule = async (data: any) => {
    if (!selectedSession) return;
    await classService.rescheduleSession(selectedSession.sessionId, data);
    fetchSessions();
  };

  // Complete Session
  const handleComplete = async () => {
    if (!selectedSession) return;
    await classService.completeSession(selectedSession.sessionId);
    fetchSessions();
  };

  // Cancel Session
  const handleCancel = async () => {
    if (!selectedSession) return;
    await classService.cancelSession(selectedSession.sessionId);
    fetchSessions();
  };

  // Shift Sessions
  const handleShift = async (data: any) => {
    if (!selectedSession) return;
    await classService.shiftFutureSessions(selectedSession.sessionId, data);
    fetchSessions();
  };

  // Update Session
  const handleUpdateSession = async (data: any) => {
    if (!selectedSession) return;
    await classService.updateSession(selectedSession.sessionId, data);
    fetchSessions();
  };

  // Delete Session
  const handleDelete = async (sessionId: string) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa buổi học này?")) return;
    try {
      await classService.deleteSession(sessionId);
      setSessions(sessions.filter((s) => s.sessionId !== sessionId));
    } catch (error) {
      console.error("Failed to delete session", error);
      alert("Xóa buổi học thất bại.");
    }
  };

  // Regenerate Schedule (with confirmation)
  const handleRegenerate = async () => {
    const confirmMsg = `Bạn đã có ${sessions.length} Session.\n\nGenerate lại sẽ:\n⚠ Xóa toàn bộ Session chưa hoàn thành.\n\nBạn có chắc chắn muốn tiếp tục?`;
    if (!window.confirm(confirmMsg)) return;

    // Delete all non-completed sessions first, then generate
    try {
      setLoading(true);
      // Filter out completed sessions
      const completedSessions = sessions.filter(s => s.status === "COMPLETED");
      const toDelete = sessions.filter(s => s.status !== "COMPLETED");
      
      // Delete non-completed sessions
      for (const session of toDelete) {
        await classService.deleteSession(session.sessionId);
      }
      
      // Show generate modal
      setShowGenerateModal(true);
    } catch (error) {
      console.error("Failed to regenerate schedule", error);
      alert("Generate lại lịch thất bại.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-center text-sm text-slate-500">Đang tải danh sách buổi học...</div>;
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
          <div className="relative">
            <button
              onClick={() => setShowAddDropdown(!showAddDropdown)}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700"
            >
              <PlusIcon />
              Thêm
              <ChevronDownIcon />
            </button>

            {showAddDropdown && (
              <div className="absolute right-0 top-full z-10 mt-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                <button
                  onClick={() => {
                    setShowAddDropdown(false);
                    handleRegenerate();
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  🔄 Generate lại lịch
                </button>
                <button
                  onClick={() => {
                    setShowAddDropdown(false);
                    setShowExtraModal(true);
                  }}
                  className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  ⭐ Thêm buổi bổ sung
                </button>
              </div>
            )}
          </div>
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
                    <StatusBadge status={session.status} />
                  </td>
                  <td className="px-4 py-4 text-right">
                    <SessionMenu
                      session={session}
                      onEdit={() => {
                        setSelectedSession(session);
                        setShowEditModal(true);
                      }}
                      onReschedule={() => {
                        setSelectedSession(session);
                        setShowRescheduleModal(true);
                      }}
                      onComplete={() => {
                        setSelectedSession(session);
                        handleComplete();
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
        onClose={() => setShowGenerateModal(false)}
        onGenerate={handleGenerateSchedule}
        lessonPlanCount={lessonPlanCount}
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
        totalSessions={sessions.filter(s => s.orderIndex >= (selectedSession?.orderIndex || 0)).length}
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
    </>
  );
}
