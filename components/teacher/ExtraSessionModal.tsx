"use client";

import { useMemo, useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface ExtraSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: {
    title?: string;
    description?: string;
    date: string;
    time: string;
    room?: string;
    meetingUrl?: string;
  }) => Promise<void>;
}

type FieldKey = "date" | "time" | "meetingUrl";

const BASE_INPUT_CLASS =
  "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1";
const NORMAL_INPUT_CLASS =
  "border-slate-300 focus:border-blue-500 focus:ring-blue-500";
const INVALID_INPUT_CLASS =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400";

export default function ExtraSessionModal({
  isOpen,
  onClose,
  onCreate,
}: ExtraSessionModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("19:00");
  const [room, setRoom] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!date.trim()) next.date = "Vui lòng chọn ngày học.";
    if (!time.trim()) next.time = "Vui lòng chọn giờ học.";
    if (meetingUrl.trim() && !/^https?:\/\/\S+$/i.test(meetingUrl.trim())) {
      next.meetingUrl = "Meeting link phải bắt đầu bằng http:// hoặc https://.";
    }
    return next;
  }, [date, time, meetingUrl]);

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

  const handleSubmit = async () => {
    setTouched({ date: true, time: true, meetingUrl: true });
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await onCreate({
        title: title || undefined,
        description: description || undefined,
        date,
        time,
        room: room || undefined,
        meetingUrl: meetingUrl || undefined,
      });
      // Reset form
      setTitle("");
      setDescription("");
      setDate("");
      setTime("19:00");
      setRoom("");
      setMeetingUrl("");
      setTouched({});
      onClose();
    } catch (error) {
      console.error("Failed to create extra session", error);
      notify.error(
        getApiErrorMessage(error, "Tạo buổi bổ sung thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-6 text-xl font-bold text-slate-900">Buổi bổ sung</h2>

        <div className="space-y-4">
          {/* Title */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Tên buổi học
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Review Grammar"
              className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Mô tả
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Nội dung buổi học..."
              rows={2}
              className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
            />
          </div>

          {/* Date */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Ngày <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              onBlur={() => touch("date")}
              aria-invalid={Boolean(fieldError("date")) || undefined}
              className={inputClass("date")}
            />
            <p className="mt-1 min-h-4 text-xs text-red-500">{fieldError("date")}</p>
          </div>

          {/* Time */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Giờ <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              onBlur={() => touch("time")}
              aria-invalid={Boolean(fieldError("time")) || undefined}
              className={inputClass("time")}
            />
            <p className="mt-1 min-h-4 text-xs text-red-500">{fieldError("time")}</p>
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
