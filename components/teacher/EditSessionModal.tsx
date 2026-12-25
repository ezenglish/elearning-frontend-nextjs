"use client";

import { useMemo, useState, useEffect } from "react";
import { ClassSessionItem } from "@/types/class";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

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

type FieldKey = "sessionDate" | "startTime" | "endTime" | "meetingUrl";

const BASE_INPUT_CLASS =
  "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1";
const NORMAL_INPUT_CLASS =
  "border-slate-300 focus:border-blue-500 focus:ring-blue-500";
const INVALID_INPUT_CLASS =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400";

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
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});

  // Populate form when session changes
  useEffect(() => {
    if (session) {
      // Format date from session
      if (session.sessionDate) {
        const date = new Date(session.sessionDate);
        setSessionDate(date.toISOString().split("T")[0]);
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
      setTouched({});
    }
  }, [session]);

  // Helper to format time for input field
  function formatTimeForInput(timeStr: string): string {
    if (timeStr.includes("T")) {
      const date = new Date(timeStr);
      const hours = date.getUTCHours().toString().padStart(2, "0");
      const minutes = date.getUTCMinutes().toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    }
    return timeStr;
  }

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!sessionDate.trim()) next.sessionDate = "Vui lòng chọn ngày học.";
    if (!startTime.trim()) next.startTime = "Vui lòng chọn giờ bắt đầu.";
    if (endTime.trim() && startTime.trim() && endTime <= startTime) {
      next.endTime = "Giờ kết thúc phải sau giờ bắt đầu.";
    }
    if (meetingUrl.trim() && !/^https?:\/\/\S+$/i.test(meetingUrl.trim())) {
      next.meetingUrl = "Meeting link phải bắt đầu bằng http:// hoặc https://.";
    }
    return next;
  }, [sessionDate, startTime, endTime, meetingUrl]);

  if (!isOpen || !session) return null;

  const touch = (field: FieldKey) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const fieldError = (field: FieldKey) =>
    touched[field] ? errors[field] ?? "" : "";

  const inputClass = (field: FieldKey) =>
    `${BASE_INPUT_CLASS} ${
      fieldError(field) ? INVALID_INPUT_CLASS : NORMAL_INPUT_CLASS
    }`;

  const handleSubmit = async () => {
    setTouched({
      sessionDate: true,
      startTime: true,
      endTime: true,
      meetingUrl: true,
    });
    if (Object.keys(errors).length > 0) return;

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
      notify.error(
        getApiErrorMessage(error, "Cập nhật buổi học thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-xl font-bold text-slate-900">Chỉnh sửa buổi học</h2>
        <p className="mb-4 text-sm text-slate-500">
          {session.sessionType === "EXTRA"
            ? "⭐ Buổi bổ sung"
            : `📘 Buổi ${session.orderIndex}`}
        </p>

        <div className="space-y-4">
          {/* Date */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Ngày <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              onBlur={() => touch("sessionDate")}
              aria-invalid={Boolean(fieldError("sessionDate")) || undefined}
              className={inputClass("sessionDate")}
            />
            <p className="mt-1 min-h-4 text-xs text-red-500">
              {fieldError("sessionDate")}
            </p>
          </div>

          {/* Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Giờ bắt đầu <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                onBlur={() => touch("startTime")}
                aria-invalid={Boolean(fieldError("startTime")) || undefined}
                className={inputClass("startTime")}
              />
              <p className="mt-1 min-h-4 text-xs text-red-500">
                {fieldError("startTime")}
              </p>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Giờ kết thúc
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                onBlur={() => touch("endTime")}
                aria-invalid={Boolean(fieldError("endTime")) || undefined}
                className={inputClass("endTime")}
              />
              <p className="mt-1 min-h-4 text-xs text-red-500">
                {fieldError("endTime")}
              </p>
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
              onBlur={() => touch("meetingUrl")}
              placeholder="https://meet.google.com/..."
              aria-invalid={Boolean(fieldError("meetingUrl")) || undefined}
              className={inputClass("meetingUrl")}
            />
            <p className="mt-1 min-h-4 text-xs text-red-500">
              {fieldError("meetingUrl")}
            </p>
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
              className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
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
