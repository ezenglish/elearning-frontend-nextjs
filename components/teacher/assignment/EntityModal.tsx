"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { BTN_PRIMARY, BTN_SECONDARY } from "./shared";

type EntityModalProps = {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
  isDirty?: boolean;
  children: ReactNode;
  error?: string;
};

export default function EntityModal({
  open,
  title,
  subtitle,
  onClose,
  onSubmit,
  isSubmitting = false,
  submitLabel = "Lưu",
  isDirty = false,
  children,
  error,
}: EntityModalProps) {
  const confirm = useConfirm();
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
    if (!open) {
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [open]);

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
      isSubmitting ||
      isConfirmingCloseRef.current ||
      closeTimerRef.current !== null
    ) {
      return;
    }

    if (!isDirty) {
      closeWithAnimation();
      return;
    }

    isConfirmingCloseRef.current = true;
    try {
      const confirmed = await confirm({
        title: "Bỏ thay đổi chưa lưu?",
        description:
          "Bạn có thay đổi chưa được lưu. Nếu đóng bây giờ, các thay đổi sẽ bị mất.",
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
  }, [closeWithAnimation, confirm, isDirty, isSubmitting]);

  useFullscreenModal({ open, onRequestClose: requestClose });

  if (!open) return null;

  return (
    <FullscreenModal
      title={title}
      subtitle={subtitle}
      onClose={requestClose}
      closing={isClosing}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        noValidate
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="soft-card rounded-2xl border border-slate-200 p-6">
              {error ? (
                <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              ) : null}

              <div className="space-y-4">{children}</div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-3xl flex-wrap-reverse items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={requestClose}
              className={BTN_SECONDARY}
              disabled={isSubmitting}
            >
              Hủy
            </button>
            <button
              type="submit"
              className={BTN_PRIMARY}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Đang lưu..." : submitLabel}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
