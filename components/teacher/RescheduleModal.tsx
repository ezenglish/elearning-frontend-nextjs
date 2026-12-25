"use client";

import { useMemo, useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface RescheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onReschedule: (data: {
    newDate: string;
    newStartTime: string;
    newEndTime?: string;
    reason?: string;
  }) => Promise<void>;
  sessionInfo?: {
    orderIndex: number;
    lessonPlanTitle?: string;
  };
}

type FieldKey = "newDate" | "newStartTime" | "newEndTime";

const BASE_INPUT_CLASS =
  "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-1";
const NORMAL_INPUT_CLASS =
  "border-slate-300 focus:border-blue-500 focus:ring-blue-500";
const INVALID_INPUT_CLASS =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400";

export default function RescheduleModal({
  isOpen,
  onClose,
  onReschedule,
  sessionInfo,
}: RescheduleModalProps) {
  const [newDate, setNewDate] = useState("");
  const [newStartTime, setNewStartTime] = useState("19:00");
  const [newEndTime, setNewEndTime] = useState("21:00");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!newDate.trim()) next.newDate = "Vui lòng chọn ngày mới.";
    if (!newStartTime.trim()) next.newStartTime = "Vui lòng chọn giờ bắt đầu.";
    if (newEndTime.trim() && newStartTime.trim() && newEndTime <= newStartTime) {
      next.newEndTime = "Giờ kết thúc phải sau giờ bắt đầu.";
    }
    return next;
  }, [newDate, newStartTime, newEndTime]);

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
    setTouched({ newDate: true, newStartTime: true, newEndTime: true });
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      await onReschedule({
        newDate,
        newStartTime,
        newEndTime: newEndTime || undefined,
        reason: reason || undefined,
      });
      // Reset form
      setNewDate("");
      setNewStartTime("19:00");
      setNewEndTime("21:00");
      setReason("");
      setTouched({});
      onClose();
    } catch (error) {
      console.error("Failed to reschedule session", error);
      notify.error(
        getApiErrorMessage(error, "Đổi lịch thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-xl font-bold text-slate-900">Đổi lịch</h2>
        {sessionInfo && (
          <p className="mb-4 text-sm text-slate-500">
            Buổi {sessionInfo.orderIndex}
            {sessionInfo.lessonPlanTitle && ` - ${sessionInfo.lessonPlanTitle}`}
          </p>
        )}

        <div className="space-y-4">
          {/* New Date */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Ngày mới <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              onBlur={() => touch("newDate")}
              aria-invalid={Boolean(fieldError("newDate")) || undefined}
              className={inputClass("newDate")}
            />
            <p className="mt-1 min-h-4 text-xs text-red-500">
              {fieldError("newDate")}
            </p>
          </div>

          {/* Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Giờ mới <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={newStartTime}
                onChange={(e) => setNewStartTime(e.target.value)}
                onBlur={() => touch("newStartTime")}
                aria-invalid={Boolean(fieldError("newStartTime")) || undefined}
                className={inputClass("newStartTime")}
              />
              <p className="mt-1 min-h-4 text-xs text-red-500">
                {fieldError("newStartTime")}
              </p>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Giờ kết thúc
              </label>
              <input
                type="time"
                value={newEndTime}
                onChange={(e) => setNewEndTime(e.target.value)}
                onBlur={() => touch("newEndTime")}
                aria-invalid={Boolean(fieldError("newEndTime")) || undefined}
                className={inputClass("newEndTime")}
              />
              <p className="mt-1 min-h-4 text-xs text-red-500">
                {fieldError("newEndTime")}
              </p>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Lý do
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Giảng viên bận"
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
