"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Copy } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (newTitle: string) => void;
  originalTitle: string;
};

export default function DuplicateStudySetModal({
  isOpen,
  onClose,
  onConfirm,
  originalTitle,
}: Props) {
  const confirm = useConfirm();
  const [title, setTitle] = useState(`${originalTitle} (bản sao)`);
  const [touched, setTouched] = useState(false);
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
    if (isOpen) {
      setTitle(`${originalTitle} (bản sao)`);
      setTouched(false);
    } else {
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen, originalTitle]);

  const initialTitle = `${originalTitle} (bản sao)`;
  const hasUnsavedChanges = title.trim() !== initialTitle.trim();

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
    if (isConfirmingCloseRef.current || closeTimerRef.current !== null) return;

    if (!hasUnsavedChanges) {
      closeWithAnimation();
      return;
    }

    isConfirmingCloseRef.current = true;
    try {
      const confirmed = await confirm({
        title: "Bỏ thay đổi chưa lưu?",
        description:
          "Bạn đã nhập tiêu đề mới cho bộ thẻ. Nếu đóng bây giờ, nội dung sẽ bị mất.",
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
  }, [closeWithAnimation, confirm, hasUnsavedChanges]);

  useFullscreenModal({ open: isOpen, onRequestClose: requestClose });

  const error =
    touched && !title.trim() ? "Vui lòng nhập tiêu đề cho bộ thẻ mới." : "";

  const handleConfirm = () => {
    setTouched(true);
    if (!title.trim()) return;
    onConfirm(title.trim());
  };

  if (!isOpen) return null;

  return (
    <FullscreenModal
      title="Nhân bản bộ thẻ"
      subtitle={originalTitle ? `Sao chép tất cả từ của “${originalTitle}” sang một bộ mới.` : undefined}
      icon={<Copy className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleConfirm();
        }}
        noValidate
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="px-6 pb-6 pt-1">
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="newTitle"
                  className="mb-2 block text-sm font-semibold text-slate-900"
                >
                  Tên bộ thẻ mới <span className="text-red-700">*</span>
                </label>
                <input
                  type="text"
                  id="newTitle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => setTouched(true)}
                  aria-invalid={Boolean(error) || undefined}
                  className="ui-field"
                  
                  autoFocus
                />
                {error ? (
                  <p className="mt-1 text-sm text-red-700">{error}</p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-border">
          <div className="flex flex-col-reverse gap-3 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={requestClose}
              className="ui-btn ui-btn-outline"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="ui-btn ui-btn-primary"
            >
              Nhân bản
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
