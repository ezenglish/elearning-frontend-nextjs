"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface CancelSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCancel: (reason: string) => Promise<void>;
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
  const confirm = useConfirm();
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const isConfirmingCloseRef = useRef(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setReason("");
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen]);

  const hasUnsavedChanges = reason.trim().length > 0;

  const closeWithAnimation = useCallback(() => {
    if (closeTimerRef.current !== null) return;
    setIsClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setIsClosing(false);
      onClose();
    }, FULLSCREEN_MODAL_CLOSE_MS);
  }, [onClose]);

  const requestClose = useCallback(async () => {
    if (
      loading ||
      isConfirmingCloseRef.current ||
      closeTimerRef.current !== null
    ) {
      return;
    }

    if (!hasUnsavedChanges) {
      closeWithAnimation();
      return;
    }

    isConfirmingCloseRef.current = true;
    try {
      const confirmed = await confirm({
        title: "Bỏ thay đổi chưa lưu?",
        description:
          "Bạn đã nhập lý do hủy buổi học. Nếu đóng bây giờ, nội dung sẽ bị mất.",
        confirmLabel: "Đóng và bỏ thay đổi",
        cancelLabel: "Tiếp tục chỉnh sửa",
        variant: "warning",
      });
      if (confirmed) {
        closeWithAnimation();
      }
    } finally {
      isConfirmingCloseRef.current = false;
    }
  }, [closeWithAnimation, confirm, hasUnsavedChanges, loading]);

  useFullscreenModal({ open: isOpen, onRequestClose: requestClose });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await onCancel(reason.trim());
      setReason("");
      closeWithAnimation();
    } catch (error) {
      console.error("Failed to cancel session", error);
      notify.error(
        getApiErrorMessage(error, "Hủy buổi học thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const subtitle = sessionInfo
    ? `Buổi ${sessionInfo.orderIndex}${
        sessionInfo.lessonPlanTitle ? ` - ${sessionInfo.lessonPlanTitle}` : ""
      }`
    : undefined;

  return (
    <FullscreenModal
      title="Hủy buổi học"
      subtitle={subtitle}
      icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="soft-card space-y-5 rounded-2xl border border-slate-200 p-6">
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                ⚠️ Học viên trong lớp sẽ nhận được thông báo hủy buổi học.
              </div>

              <div>
                <label
                  htmlFor="cancel-session-reason"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Lý do
                </label>
                <input
                  id="cancel-session-reason"
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ví dụ: Nghỉ lễ"
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  disabled={loading}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-2xl flex-wrap-reverse items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={requestClose}
              disabled={loading}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 disabled:opacity-50"
            >
              Không hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-red-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-red-500/30 transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Đang xử lý..." : "Xác nhận hủy"}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
