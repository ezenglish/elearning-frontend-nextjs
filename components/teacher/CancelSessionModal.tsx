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
      tone="red"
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
          <div className="px-6 pb-6 pt-1">
            <div className="space-y-5">
              <p className="text-slate-600">
                Học viên trong lớp sẽ nhận được thông báo hủy buổi học.
              </p>

              <div>
                <label
                  htmlFor="cancel-session-reason"
                  className="mb-2 block text-sm font-semibold text-slate-900"
                >
                  Lý do
                </label>
                <input
                  id="cancel-session-reason"
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Ví dụ: Nghỉ lễ"
                  className="ui-field"
                  disabled={loading}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-border">
          <div className="flex flex-col-reverse gap-3 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={requestClose}
              disabled={loading}
              className="ui-btn ui-btn-outline"
            >
              Không hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="ui-btn ui-btn-destructive"
            >
              {loading ? "Đang xử lý..." : "Hủy buổi học"}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
