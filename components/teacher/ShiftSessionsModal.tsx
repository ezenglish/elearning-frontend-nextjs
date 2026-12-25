"use client";

import { useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface ShiftSessionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShift: (data: { days?: number; hours?: number }) => Promise<void>;
  sessionInfo?: {
    orderIndex: number;
    lessonPlanTitle?: string;
  };
  totalSessions: number;
}

export default function ShiftSessionsModal({
  isOpen,
  onClose,
  onShift,
  sessionInfo,
  totalSessions,
}: ShiftSessionsModalProps) {
  const [shiftType, setShiftType] = useState<"days" | "hours">("days");
  const [days, setDays] = useState(7);
  const [hours, setHours] = useState(2);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);

  if (!isOpen) return null;

  const activeValue = shiftType === "days" ? days : hours;
  const validationError =
    !Number.isFinite(activeValue) || activeValue < 1
      ? shiftType === "days"
        ? "Số ngày dời phải lớn hơn 0."
        : "Số giờ dời phải lớn hơn 0."
      : "";
  const fieldError = touched ? validationError : "";

  const handleSubmit = async () => {
    setTouched(true);
    if (validationError) return;
    setLoading(true);
    try {
      if (shiftType === "days") {
        await onShift({ days });
      } else {
        await onShift({ hours });
      }
      onClose();
    } catch (error) {
      console.error("Failed to shift sessions", error);
      notify.error(
        getApiErrorMessage(error, "Dời lịch thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-xl font-bold text-slate-900">Dời toàn bộ lịch</h2>
        {sessionInfo && (
          <p className="mb-4 text-sm text-slate-500">
            Từ Buổi {sessionInfo.orderIndex} trở đi ({totalSessions} buổi)
          </p>
        )}

        <div className="space-y-4">
          {/* Shift Type Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setShiftType("days")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                shiftType === "days"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Theo ngày
            </button>
            <button
              onClick={() => setShiftType("hours")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                shiftType === "hours"
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Theo giờ
            </button>
          </div>

          {/* Days Input */}
          {shiftType === "days" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Số ngày dời
              </label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setDays((d) => Math.max(1, d - 1))}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
                >
                  -
                </button>
                <input
                  type="number"
                  value={days}
                  onChange={(e) => {
                    setTouched(true);
                    setDays(parseInt(e.target.value) || 0);
                  }}
                  min={1}
                  aria-invalid={Boolean(fieldError) || undefined}
                  className={`w-20 rounded-lg border px-3 py-2 text-center text-sm focus:outline-none focus:ring-1 ${
                    fieldError
                      ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400"
                      : "border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                  }`}
                />
                <button
                  onClick={() => setDays((d) => d + 1)}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
                >
                  +
                </button>
                <span className="text-sm text-slate-500">ngày</span>
              </div>
              <p className="mt-1 min-h-4 text-xs text-red-500">
                {shiftType === "days" ? fieldError : ""}
              </p>
            </div>
          )}

          {/* Hours Input */}
          {shiftType === "hours" && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Số giờ dời
              </label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setHours((h) => Math.max(1, h - 1))}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
                >
                  -
                </button>
                <input
                  type="number"
                  value={hours}
                  onChange={(e) => {
                    setTouched(true);
                    setHours(parseInt(e.target.value) || 0);
                  }}
                  min={1}
                  aria-invalid={Boolean(fieldError) || undefined}
                  className={`w-20 rounded-lg border px-3 py-2 text-center text-sm focus:outline-none focus:ring-1 ${
                    fieldError
                      ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400"
                      : "border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                  }`}
                />
                <button
                  onClick={() => setHours((h) => h + 1)}
                  className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
                >
                  +
                </button>
                <span className="text-sm text-slate-500">giờ</span>
              </div>
              <p className="mt-1 min-h-4 text-xs text-red-500">
                {shiftType === "hours" ? fieldError : ""}
              </p>
            </div>
          )}

          {/* Warning */}
          <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
            ⚠️ Toàn bộ {totalSessions} buổi từ Buổi {sessionInfo?.orderIndex} trở đi sẽ được dời lịch.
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
            {loading ? "Đang xử lý..." : "Dời lịch"}
          </button>
        </div>
      </div>
    </div>
  );
}