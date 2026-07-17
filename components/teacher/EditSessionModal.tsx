"use client";

import { useState, useEffect } from "react";
import { ClassSessionItem } from "@/types/class";

interface EditSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (data: {
    sessionDate?: string;
    startTime?: string;
    endTime?: string;
    room?: string;
    meetingUrl?: string;
  }) => Promise<void>;
  session: ClassSessionItem | null;
}

export default function EditSessionModal({
  isOpen,
  onClose,
  onUpdate,
  session,
}: EditSessionModalProps) {
  const [sessionDate, setSessionDate] = useState("");
  const [startTime, setStartTime] = useState("19:00");
  const [endTime, setEndTime] = useState("21:00");
  const [room, setRoom] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [loading, setLoading] = useState(false);

  // Populate form when session changes
  useEffect(() => {
    if (session) {
      // Format date from session
      if (session.sessionDate) {
        const date = new Date(session.sessionDate);
        setSessionDate(date.toISOString().split('T')[0]);
      }
      // Format time from session
      if (session.startTime) {
        setStartTime(formatTimeForInput(session.startTime));
      }
      if (session.endTime) {
        setEndTime(formatTimeForInput(session.endTime));
      }
      setRoom(session.room || "");
      setMeetingUrl(session.meetingUrl || "");
    }
  }, [session]);

  // Helper to format time for input field
  function formatTimeForInput(timeStr: string): string {
    if (timeStr.includes('T')) {
      const date = new Date(timeStr);
      const hours = date.getUTCHours().toString().padStart(2, '0');
      const minutes = date.getUTCMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    }
    return timeStr;
  }

  if (!isOpen || !session) return null;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onUpdate({
        sessionDate,
        startTime,
        endTime: endTime || undefined,
        room: room || undefined,
        meetingUrl: meetingUrl || undefined,
      });
      onClose();
    } catch (error) {
      console.error("Failed to update session", error);
      alert("Cập nhật buổi học thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-xl font-bold text-slate-900">Chỉnh sửa buổi học</h2>
        <p className="mb-4 text-sm text-slate-500">
          {session.sessionType === "EXTRA" ? "⭐ Buổi bổ sung" : `📘 Buổi ${session.orderIndex}`}
        </p>

        <div className="space-y-4">
          {/* Date */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Ngày
            </label>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Giờ bắt đầu
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Giờ kết thúc
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Meeting URL */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Meeting Link
            </label>
            <input
              type="url"
              value={meetingUrl}
              onChange={(e) => setMeetingUrl(e.target.value)}
              placeholder="https://meet.google.com/..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Room */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Phòng
            </label>
            <input
              type="text"
              value={room}
              onChange={(e) => setRoom(e.target.value)}
              placeholder="Phòng 101"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Đang xử lý..." : "Lưu"}
          </button>
        </div>
      </div>
    </div>
  );
}