"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PencilLine } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { addNotification } from "@/lib/notifications";
import { notify } from "@/lib/notify";
import { sessionService } from "@/services/session.service";
import type { CourseSession } from "@/types/session.type";
import { getSessionLabel } from "./session-display";

type SessionEditModalProps = {
  session: CourseSession | null;
  open: boolean;
  onClose: () => void;
  onSuccess: (updated: CourseSession) => void;
};

const baseInputClass =
  "mt-1 w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition";
const normalInputClass =
  "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
const invalidInputClass =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-2 focus:ring-red-400/20";

type FormState = {
  title: string;
  description: string;
};

type FieldKey = keyof FormState;

export default function SessionEditModal({
  session,
  open,
  onClose,
  onSuccess,
}: SessionEditModalProps) {
  const confirm = useConfirm();
  const [form, setForm] = useState<FormState>({ title: "", description: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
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

  // Sync form when the session changes or modal opens
  useEffect(() => {
    if (open && session) {
      setForm({
        title: session.title,
        description: session.content ?? "",
      });
      setServerErrors({});
      setTouched({});
    }
  }, [open, session]);

  const hasUnsavedChanges = Boolean(
    session &&
      (form.title !== session.title || form.description !== (session.content ?? ""))
  );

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
    if (isSubmitting || isConfirmingCloseRef.current || closeTimerRef.current !== null) {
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
  }, [closeWithAnimation, confirm, hasUnsavedChanges, isSubmitting]);

  useFullscreenModal({ open, onRequestClose: requestClose });

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!form.title.trim()) next.title = "Vui lòng nhập tiêu đề buổi học.";
    return next;
  }, [form]);

  const updateField = (key: FieldKey, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setServerErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const fieldError = (field: FieldKey) =>
    serverErrors[field] || (touched[field] ? errors[field] ?? "" : "");

  const fieldClass = (field: FieldKey) =>
    `${baseInputClass} ${fieldError(field) ? invalidInputClass : normalInputClass}`;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ title: true });
    if (Object.keys(errors).length > 0 || !session) return;

    setIsSubmitting(true);
    setServerErrors({});

    try {
      const updated = await sessionService.update(session.id, {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
      });
      notify.success("Cập nhật buổi học thành công.");
      addNotification({
        category: "session_update",
        title: "Cập nhật buổi học",
        message: `Buổi học "${updated.title}" vừa được cập nhật thông tin.`,
        href: `/dashboard/teacher/courses/${session.course_id}`,
      });
      onSuccess(updated);
      closeWithAnimation();
    } catch (err) {
      const mapped: Partial<Record<FieldKey, string>> = {};
      for (const [key, message] of Object.entries(getApiFieldErrors(err))) {
        if (key === "title" || key === "description") mapped[key] = message;
      }
      if (Object.keys(mapped).length > 0) {
        setServerErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(err, "Không thể cập nhật buổi học. Vui lòng thử lại.")
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open || !session) return null;

  return (
    <FullscreenModal
      title="Chỉnh sửa thông tin khóa học"
      subtitle={getSessionLabel(session)}
      icon={<PencilLine className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="soft-card space-y-4 rounded-2xl border border-slate-200 p-6">
              {/* Title */}
              <div>
                <label htmlFor="edit-session-title" className="block text-sm font-medium text-slate-700">
                  Tiêu đề buổi học <span className="text-red-500">*</span>
                </label>
                <input
                  id="edit-session-title"
                  type="text"
                  className={fieldClass("title")}
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
                  aria-invalid={Boolean(fieldError("title")) || undefined}
                  placeholder="Buổi 1 TOEIC Vocabulary"
                />
                {fieldError("title") ? (
                  <p className="mt-1 text-xs text-red-600">{fieldError("title")}</p>
                ) : null}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="edit-session-desc" className="block text-sm font-medium text-slate-700">
                  Mô tả / nội dung
                </label>
                <textarea
                  id="edit-session-desc"
                  rows={5}
                  className={fieldClass("description")}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, description: true }))}
                  aria-invalid={Boolean(fieldError("description")) || undefined}
                  placeholder="100 từ vựng chủ đề Office"
                />
                {fieldError("description") ? (
                  <p className="mt-1 text-xs text-red-600">{fieldError("description")}</p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-3xl flex-wrap-reverse items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={requestClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Đang lưu...
                </span>
              ) : (
                "Lưu thay đổi"
              )}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
