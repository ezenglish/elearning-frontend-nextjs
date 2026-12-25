"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookPlus } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { addNotification } from "@/lib/notifications";
import { notify } from "@/lib/notify";
import { sessionService } from "@/services/session.service";
import type { CreateCourseSessionRequest } from "@/types/session.type";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type SessionCreateFormProps = {
  courseId: string;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

type FieldKey = "title" | "description" | "order_index";

const baseInputClass =
  "mt-1 w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition";
const normalInputClass =
  "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
const invalidInputClass =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-2 focus:ring-red-400/20";

const emptyForm = (courseId: string): CreateCourseSessionRequest => ({
  courseId,
  title: "",
  description: "",
  order_index: 0,
});

function mapServerFieldErrors(raw: Record<string, string>) {
  const mapped: Partial<Record<FieldKey, string>> = {};
  for (const [key, message] of Object.entries(raw)) {
    const field = (key === "orderIndex" ? "order_index" : key) as FieldKey;
    if (field === "title" || field === "description" || field === "order_index") {
      mapped[field] = message;
    }
  }
  return mapped;
}

export default function SessionCreateForm({
  courseId,
  open,
  onClose,
  onSuccess,
}: SessionCreateFormProps) {
  const confirm = useConfirm();
  const [form, setForm] = useState<CreateCourseSessionRequest>(() =>
    emptyForm(courseId)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<
    Partial<Record<FieldKey, string>>
  >({});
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
    if (open) {
      setForm(emptyForm(courseId));
      setServerErrors({});
      setTouched({});
    } else {
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [open, courseId]);

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!form.title.trim()) next.title = "Vui lòng nhập tiêu đề buổi học.";
    if (!form.description.trim()) next.description = "Vui lòng nhập mô tả.";
    if (form.order_index < 0) next.order_index = "Thứ tự không hợp lệ.";
    return next;
  }, [form]);

  const hasUnsavedChanges =
    form.title.trim() !== "" ||
    form.description.trim() !== "" ||
    form.order_index !== 0;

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

    if (!hasUnsavedChanges) {
      closeWithAnimation();
      return;
    }

    isConfirmingCloseRef.current = true;
    try {
      const confirmed = await confirm({
        title: "Bỏ thay đổi chưa lưu?",
        description:
          "Bạn có thông tin buổi học chưa được lưu. Nếu đóng bây giờ, các thay đổi sẽ bị mất.",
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

  const updateField = <K extends keyof CreateCourseSessionRequest>(
    key: K,
    value: CreateCourseSessionRequest[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === "title" || key === "description" || key === "order_index") {
      const field = key as FieldKey;
      setServerErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const fieldError = (field: FieldKey) =>
    serverErrors[field] || (touched[field] ? errors[field] ?? "" : "");

  const fieldClass = (field: FieldKey) =>
    `${baseInputClass} ${fieldError(field) ? invalidInputClass : normalInputClass}`;

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      title: true,
      description: true,
      order_index: true,
    });

    if (Object.keys(errors).length > 0 || isSubmitting) return;

    setServerErrors({});
    setIsSubmitting(true);

    try {
      await sessionService.create(form);
      notify.success("Đã thêm buổi học mới.");
      addNotification({
        category: "schedule",
        title: "Buổi học mới",
        message: `Buổi học "${form.title.trim()}" đã được thêm vào khóa học.`,
        href: `/dashboard/teacher/courses/${courseId}`,
      });
      onSuccess();
      closeWithAnimation();
    } catch (error: unknown) {
      const mapped = mapServerFieldErrors(getApiFieldErrors(error));
      if (Object.keys(mapped).length > 0) {
        setServerErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(error, "Tạo buổi học thất bại. Vui lòng thử lại.")
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <FullscreenModal
      title="Thêm buổi học"
      subtitle="Điền thông tin buổi học mới cho khóa học này."
      icon={<BookPlus className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      <form
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
        onSubmit={onSubmit}
        noValidate
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="soft-card space-y-5 rounded-2xl border border-slate-200 p-6">
              <div>
                <label
                  htmlFor="session-title"
                  className="block text-sm font-medium text-slate-700"
                >
                  Tiêu đề buổi học
                </label>
                <Input
                  id="session-title"
                  className={fieldClass("title")}
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
                  aria-invalid={Boolean(fieldError("title")) || undefined}
                  placeholder="Buổi 1 TOEIC Vocabulary"
                  disabled={isSubmitting}
                />
                {fieldError("title") ? (
                  <p className="mt-1 text-xs text-red-600">{fieldError("title")}</p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="session-description"
                  className="block text-sm font-medium text-slate-700"
                >
                  Mô tả / nội dung
                </label>
                <textarea
                  id="session-description"
                  rows={3}
                  className={fieldClass("description")}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, description: true }))
                  }
                  aria-invalid={Boolean(fieldError("description")) || undefined}
                  placeholder="100 từ vựng chủ đề Office"
                  disabled={isSubmitting}
                />
                {fieldError("description") ? (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldError("description")}
                  </p>
                ) : null}
              </div>

              <div className="sm:max-w-[50%]">
                <label
                  htmlFor="order-index"
                  className="block text-sm font-medium text-slate-700"
                >
                  Thứ tự
                </label>
                <Input
                  id="order-index"
                  type="number"
                  min={0}
                  className={fieldClass("order_index")}
                  value={form.order_index}
                  onChange={(e) =>
                    updateField("order_index", Number(e.target.value) || 0)
                  }
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, order_index: true }))
                  }
                  aria-invalid={Boolean(fieldError("order_index")) || undefined}
                  disabled={isSubmitting}
                />
                {fieldError("order_index") ? (
                  <p className="mt-1 text-xs text-red-600">
                    {fieldError("order_index")}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-2xl flex-wrap-reverse items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <Button
              type="button"
              variant="outline"
              onClick={requestClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700 disabled:opacity-50"
            >
              Hủy
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Đang tạo..." : "Tạo buổi học"}
            </Button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
