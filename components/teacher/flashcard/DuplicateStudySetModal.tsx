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
  const [title, setTitle] = useState(`${originalTitle} Copy`);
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
      setTitle(`${originalTitle} Copy`);
      setTouched(false);
    } else {
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen, originalTitle]);

  const initialTitle = `${originalTitle} Copy`;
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
          "Bạn đã nhập tiêu đề mới cho study set. Nếu đóng bây giờ, nội dung sẽ bị mất.",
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
    touched && !title.trim() ? "Vui lòng nhập tiêu đề cho study set mới." : "";

  const handleConfirm = () => {
    setTouched(true);
    if (!title.trim()) return;
    onConfirm(title.trim());
  };

  if (!isOpen) return null;

  return (
    <FullscreenModal
      title="Duplicate Study Set"
      subtitle={originalTitle || undefined}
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
          <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="soft-card space-y-5 rounded-2xl border border-slate-200 p-6">
              <div>
                <label
                  htmlFor="newTitle"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  New Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="newTitle"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => setTouched(true)}
                  aria-invalid={Boolean(error) || undefined}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2 ${
                    error
                      ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20"
                      : "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                  placeholder="Enter a new title"
                  autoFocus
                />
                {error ? (
                  <p className="mt-1 text-xs text-red-600">{error}</p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-2xl flex-wrap-reverse items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={requestClose}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
            >
              Duplicate
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
