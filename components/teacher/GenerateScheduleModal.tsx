"use client";

import { useMemo, useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface GenerateScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (data: {
    startDate: string;
    weekdays: number[];
    startTime: string;
    endTime?: string;
    room?: string;
    meetingUrl?: string;
  }) => Promise<void>;
  lessonPlanCount: number;
}

const WEEKDAYS = [
  { value: 0, label: "CN" },
  { value: 1, label: "T2" },
  { value: 2, label: "T3" },
  { value: 3, label: "T4" },
  { value: 4, label: "T5" },
  { value: 5, label: "T6" },
  { value: 6, label: "T7" },
];

type FieldKey =
  | "startDate"
  | "weekdays"
  | "startTime"
  | "endTime"
  | "meetingUrl";

const BASE_INPUT_CLASS =
  "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1";
const NORMAL_INPUT_CLASS =
  "border-slate-300 focus:border-blue-500 focus:ring-blue-500";
const INVALID_INPUT_CLASS =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400";

export default function GenerateScheduleModal({
  isOpen,
  onClose,
  onGenerate,
  lessonPlanCount,
}: GenerateScheduleModalProps) {
  const [startDate, setStartDate] = useState("");
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3, 5]); // Default: Mon, Wed, Fri
  const [startTime, setStartTime] = useState("19:00");
  const [endTime, setEndTime] = useState("21:00");
  const [room, setRoom] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!startDate.trim()) next.startDate = "Vui lòng chọn ngày bắt đầu.";
    if (selectedDays.length === 0) {
      next.weekdays = "Vui lòng chọn ít nhất một ngày trong tuần.";
    }
    if (!startTime.trim()) next.startTime = "Vui lòng chọn giờ bắt đầu.";
    if (endTime.trim() && startTime.trim() && endTime <= startTime) {
      next.endTime = "Giờ kết thúc phải sau giờ bắt đầu.";
    }
    if (meetingUrl.trim() && !/^https?:\/\/\S+$/i.test(meetingUrl.trim())) {
      next.meetingUrl = "Meeting link phải bắt đầu bằng http:// hoặc https://.";
    }
    return next;
  }, [startDate, selectedDays, startTime, endTime, meetingUrl]);

  if (!isOpen) return null;

  const touch = (field: FieldKey) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const fieldError = (field: FieldKey) =>
    touched[field] ? errors[field] ?? "" : "";

  const inputClass = (field: FieldKey) =>
    `${BASE_INPUT_CLASS} ${
      fieldError(field) ? INVALID_INPUT_CLASS : NORMAL_INPUT_CLASS
    }`;

  const toggleDay = (day: number) => {
    setTouched((prev) => ({ ...prev, weekdays: true }));
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort()
    );
  };

  const handleSubmit = async () => {
    setTouched({
      startDate: true,
      weekdays: true,
      startTime: true,
      endTime: true,
      meetingUrl: true,
    });
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await onGenerate({
        startDate,
        weekdays: selectedDays,
        startTime,
        endTime: endTime || undefined,
        room: room || undefined,
        meetingUrl: meetingUrl || undefined,
      });
      onClose();
    } catch (error) {
      console.error("Failed to generate schedule", error);
      notify.error(
        getApiErrorMessage(error, "Sinh lịch học thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-6 text-xl font-bold text-slate-900">Sinh lịch học</h2>

        <div className="space-y-4">
          {/* Start Date */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Ngày bắt đầu <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              onBlur={() => touch("startDate")}
              aria-invalid={Boolean(fieldError("startDate")) || undefined}
              className={inputClass("startDate")}
            />
            <p className="mt-1 min-h-4 text-xs text-red-500">
              {fieldError("startDate")}
            </p>
          </div>

          {/* Weekdays */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Lặp vào các ngày <span className="text-red-500">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {WEEKDAYS.map((day) => (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => toggleDay(day.value)}
                  className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                    selectedDays.includes(day.value)
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {day.label}
                </button>
              ))}
            </div>
            <p className="mt-1 min-h-4 text-xs text-red-500">
              {fieldError("weekdays")}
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
            {loading ? "Đang xử lý..." : "Sinh lịch"}
          </button>
        </div>
      </div>
    </div>
  );
}
