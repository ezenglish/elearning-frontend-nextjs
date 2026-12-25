"use client";

import { useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface CancelSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCancel: () => Promise<void>;
  sessionInfo?: {
    orderIndex: number;
    lessonPlanTitle?: string;
  };
}

export default function CancelSessionModal({
  isOpen,
  onClose,
  onCancel,
  sessionInfo,
}: CancelSessionModalProps) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onCancel();
      setReason("");
      onClose();
    } catch (error) {
      console.error("Failed to cancel session", error);
      notify.error(
        getApiErrorMessage(error, "Hủy buổi học thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-2 text-xl font-bold text-slate-900">Hủy buổi học</h2>
        {sessionInfo && (
          <p className="mb-4 text-sm text-slate-500">
            Buổi {sessionInfo.orderIndex}
            {sessionInfo.lessonPlanTitle && ` - ${sessionInfo.lessonPlanTitle}`}
          </p>
        )}

        <div className="space-y-4">
          {/* Reason */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Lý do
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Nghỉ lễ"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Warning */}
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            ⚠️ Buổi học sẽ bị hủy và không thể khôi phục.
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={loading}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            Không hủy
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? "Đang xử lý..." : "Xác nhận hủy"}
          </button>
        </div>
      </div>
    </div>
  );
}