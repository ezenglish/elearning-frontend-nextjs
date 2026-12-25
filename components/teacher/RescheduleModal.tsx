"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarClock } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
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

type FormState = {
  newDate: string;
  newStartTime: string;
  newEndTime: string;
  reason: string;
};

const INITIAL_FORM: FormState = {
  newDate: "",
  newStartTime: "19:00",
  newEndTime: "21:00",
  reason: "",
};

const BASE_INPUT_CLASS =
  "w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2";
const NORMAL_INPUT_CLASS =
  "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20";
const INVALID_INPUT_CLASS =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400/20";

export default function RescheduleModal({
  isOpen,
  onClose,
  onReschedule,
  sessionInfo,
}: RescheduleModalProps) {
  const confirm = useConfirm();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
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

  useEffect(() => {
    if (!isOpen) {
      setForm(INITIAL_FORM);
      setTouched({});
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen]);

  const hasUnsavedChanges =
    form.newDate !== INITIAL_FORM.newDate ||
    form.newStartTime !== INITIAL_FORM.newStartTime ||
    form.newEndTime !== INITIAL_FORM.newEndTime ||
    form.reason !== INITIAL_FORM.reason;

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
          "Bạn có thông tin đổi lịch chưa được lưu. Nếu đóng bây giờ, các thay đổi sẽ bị mất.",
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

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!form.newDate.trim()) next.newDate = "Vui lòng chọn ngày mới.";
    if (!form.newStartTime.trim()) {
      next.newStartTime = "Vui lòng chọn giờ bắt đầu.";
    }
    if (
      form.newEndTime.trim() &&
      form.newStartTime.trim() &&
      form.newEndTime <= form.newStartTime
    ) {
      next.newEndTime = "Giờ kết thúc phải sau giờ bắt đầu.";
    }
    return next;
  }, [form]);

  const touch = (field: FieldKey) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const fieldError = (field: FieldKey) =>
    touched[field] ? errors[field] ?? "" : "";

  const inputClass = (field: FieldKey) =>
    `${BASE_INPUT_CLASS} ${
      fieldError(field) ? INVALID_INPUT_CLASS : NORMAL_INPUT_CLASS
    }`;

  const updateField = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ newDate: true, newStartTime: true, newEndTime: true });
    if (Object.keys(errors).length > 0 || loading) return;

    setLoading(true);
    try {
      await onReschedule({
        newDate: form.newDate,
        newStartTime: form.newStartTime,
        newEndTime: form.newEndTime || undefined,
        reason: form.reason || undefined,
      });
      setForm(INITIAL_FORM);
      setTouched({});
      closeWithAnimation();
    } catch (error) {
      console.error("Failed to reschedule session", error);
      notify.error(
        getApiErrorMessage(error, "Đổi lịch thất bại. Vui lòng thử lại.")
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
      title="Đổi lịch"
      subtitle={subtitle}
      icon={<CalendarClock className="h-5 w-5" aria-hidden="true" />}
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
              <div>
                <label
                  htmlFor="reschedule-new-date"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Ngày mới <span className="text-red-500">*</span>
                </label>
                <input
                  id="reschedule-new-date"
                  type="date"
                  value={form.newDate}
                  onChange={(e) => updateField("newDate", e.target.value)}
                  onBlur={() => touch("newDate")}
                  aria-invalid={Boolean(fieldError("newDate")) || undefined}
                  className={inputClass("newDate")}
                  disabled={loading}
                />
                <p className="mt-1 min-h-4 text-xs text-red-500">
                  {fieldError("newDate")}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reschedule-start-time"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Giờ mới <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="reschedule-start-time"
                    type="time"
                    value={form.newStartTime}
                    onChange={(e) =>
                      updateField("newStartTime", e.target.value)
                    }
                    onBlur={() => touch("newStartTime")}
                    aria-invalid={Boolean(fieldError("newStartTime")) || undefined}
                    className={inputClass("newStartTime")}
                    disabled={loading}
                  />
                  <p className="mt-1 min-h-4 text-xs text-red-500">
                    {fieldError("newStartTime")}
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="reschedule-end-time"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Giờ kết thúc
                  </label>
                  <input
                    id="reschedule-end-time"
                    type="time"
                    value={form.newEndTime}
                    onChange={(e) => updateField("newEndTime", e.target.value)}
                    onBlur={() => touch("newEndTime")}
                    aria-invalid={Boolean(fieldError("newEndTime")) || undefined}
                    className={inputClass("newEndTime")}
                    disabled={loading}
                  />
                  <p className="mt-1 min-h-4 text-xs text-red-500">
                    {fieldError("newEndTime")}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reschedule-reason"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Lý do
                </label>
                <input
                  id="reschedule-reason"
                  type="text"
                  value={form.reason}
                  onChange={(e) => updateField("reason", e.target.value)}
                  placeholder="Ví dụ: Giảng viên bận"
                  className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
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
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Đang xử lý..." : "Lưu"}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
