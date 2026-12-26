"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface GenerateScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (data: {
    startDate: string;
    weekdays: number[];
    startTime: string;
    endTime?: string;
    room?: string;
    meetingUrl?: string;
  }) => Promise<void>;
  lessonPlanCount: number;
  mode?: "create" | "regenerate";
  onPreview?: (data: {
    startDate: string;
    weekdays: number[];
    startTime: string;
    endTime?: string;
    room?: string;
    meetingUrl?: string;
  }) => Promise<any>;
  preview?: any;
  onConfirmRegenerate?: (data: {
    startDate: string;
    weekdays: number[];
    startTime: string;
    endTime?: string;
    room?: string;
    meetingUrl?: string;
  }, fingerprint: string) => Promise<void>;
}

const WEEKDAYS = [
  { value: 0, label: "CN" },
  { value: 1, label: "T2" },
  { value: 2, label: "T3" },
  { value: 3, label: "T4" },
  { value: 4, label: "T5" },
  { value: 5, label: "T6" },
  { value: 6, label: "T7" },
];

type FieldKey =
  | "startDate"
  | "weekdays"
  | "startTime"
  | "endTime"
  | "meetingUrl";

type FormState = {
  startDate: string;
  selectedDays: number[];
  startTime: string;
  endTime: string;
  room: string;
  meetingUrl: string;
};

const INITIAL_FORM: FormState = {
  startDate: "",
  selectedDays: [1, 3, 5],
  startTime: "19:00",
  endTime: "21:00",
  room: "",
  meetingUrl: "",
};

const BASE_INPUT_CLASS =
  "w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2";
const NORMAL_INPUT_CLASS =
  "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20";
const INVALID_INPUT_CLASS =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400/20";

export default function GenerateScheduleModal({
  isOpen,
  onClose,
  onGenerate,
  lessonPlanCount,
  mode = "create",
  onPreview,
  preview,
  onConfirmRegenerate,
}: GenerateScheduleModalProps) {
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
    form.startDate !== INITIAL_FORM.startDate ||
    form.selectedDays.join(",") !== INITIAL_FORM.selectedDays.join(",") ||
    form.startTime !== INITIAL_FORM.startTime ||
    form.endTime !== INITIAL_FORM.endTime ||
    form.room !== INITIAL_FORM.room ||
    form.meetingUrl !== INITIAL_FORM.meetingUrl;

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
          "Bạn có thông tin lịch học chưa được lưu. Nếu đóng bây giờ, các thay đổi sẽ bị mất.",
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
    if (!form.startDate.trim()) next.startDate = "Vui lòng chọn ngày bắt đầu.";
    if (form.selectedDays.length === 0) {
      next.weekdays = "Vui lòng chọn ít nhất một ngày trong tuần.";
    }
    if (!form.startTime.trim()) next.startTime = "Vui lòng chọn giờ bắt đầu.";
    if (
      form.endTime.trim() &&
      form.startTime.trim() &&
      form.endTime <= form.startTime
    ) {
      next.endTime = "Giờ kết thúc phải sau giờ bắt đầu.";
    }
    if (
      form.meetingUrl.trim() &&
      !/^https?:\/\/\S+$/i.test(form.meetingUrl.trim())
    ) {
      next.meetingUrl = "Meeting link phải bắt đầu bằng http:// hoặc https://.";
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

  const toggleDay = (day: number) => {
    setTouched((prev) => ({ ...prev, weekdays: true }));
    setForm((prev) => ({
      ...prev,
      selectedDays: prev.selectedDays.includes(day)
        ? prev.selectedDays.filter((d) => d !== day)
        : [...prev.selectedDays, day].sort((a, b) => a - b),
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      startDate: true,
      weekdays: true,
      startTime: true,
      endTime: true,
      meetingUrl: true,
    });
    if (Object.keys(errors).length > 0 || loading) return;

    setLoading(true);
    try {
      const payload = {
        startDate: form.startDate,
        weekdays: form.selectedDays,
        startTime: form.startTime,
        endTime: form.endTime || undefined,
        room: form.room || undefined,
        meetingUrl: form.meetingUrl || undefined,
      };
      if (mode === "regenerate" && !preview && onPreview) {
        await onPreview(payload);
        return;
      }
      if (mode === "regenerate" && preview && onConfirmRegenerate) {
        await onConfirmRegenerate(payload, preview.fingerprint);
      } else {
        await onGenerate(payload);
      }
      closeWithAnimation();
    } catch (error) {
      console.error("Failed to generate schedule", error);
      notify.error(
        getApiErrorMessage(error, "Sinh lịch học thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
      <FullscreenModal
      title={mode === "regenerate" ? "Điều chỉnh lịch học" : "Sinh lịch học"}
      subtitle={
        mode === "regenerate"
          ? "Kiểm tra preview trước khi xác nhận thay đổi."
          : `Lộ trình khóa học có ${lessonPlanCount} Lesson Plan.`
      }
      icon={<CalendarDays className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
        {mode === "regenerate" && preview ? (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">Preview lịch học</p>
            <p className="mt-1">
              {preview.currentCount} buổi hiện tại → {preview.proposedCount} buổi sau điều chỉnh.
            </p>
            <p className="mt-1">
              Giữ lại: {preview.preserved?.length ?? 0}; bị khóa bảo vệ: {preview.blocked?.length ?? 0}.
            </p>
            {preview.warnings?.map((warning: string) => (
              <p key={warning} className="mt-2 text-red-700">{warning}</p>
            ))}
          </div>
        ) : null}
        <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="soft-card space-y-5 rounded-2xl border border-slate-200 p-6">
              <div>
                <label
                  htmlFor="generate-start-date"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Ngày bắt đầu <span className="text-red-500">*</span>
                </label>
                <input
                  id="generate-start-date"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => updateField("startDate", e.target.value)}
                  onBlur={() => touch("startDate")}
                  aria-invalid={Boolean(fieldError("startDate")) || undefined}
                  className={inputClass("startDate")}
                  disabled={loading}
                />
                <p className="mt-1 min-h-4 text-xs text-red-500">
                  {fieldError("startDate")}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Lặp vào các ngày <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {WEEKDAYS.map((day) => (
                    <button
                      key={day.value}
                      type="button"
                      onClick={() => toggleDay(day.value)}
                      className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                        form.selectedDays.includes(day.value)
                          ? "bg-blue-600 text-white"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                      disabled={loading}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1 min-h-4 text-xs text-red-500">
                  {fieldError("weekdays")}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="generate-start-time"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Giờ bắt đầu <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="generate-start-time"
                    type="time"
                    value={form.startTime}
                    onChange={(e) => updateField("startTime", e.target.value)}
                    onBlur={() => touch("startTime")}
                    aria-invalid={Boolean(fieldError("startTime")) || undefined}
                    className={inputClass("startTime")}
                    disabled={loading}
                  />
                  <p className="mt-1 min-h-4 text-xs text-red-500">
                    {fieldError("startTime")}
                  </p>
                </div>
                <div>
                  <label
                    htmlFor="generate-end-time"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Giờ kết thúc
                  </label>
                  <input
                    id="generate-end-time"
                    type="time"
                    value={form.endTime}
                    onChange={(e) => updateField("endTime", e.target.value)}
                    onBlur={() => touch("endTime")}
                    aria-invalid={Boolean(fieldError("endTime")) || undefined}
                    className={inputClass("endTime")}
                    disabled={loading}
                  />
                  <p className="mt-1 min-h-4 text-xs text-red-500">
                    {fieldError("endTime")}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="generate-meeting-url"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Meeting Link
                </label>
                <input
                  id="generate-meeting-url"
                  type="url"
                  value={form.meetingUrl}
                  onChange={(e) => updateField("meetingUrl", e.target.value)}
                  onBlur={() => touch("meetingUrl")}
                  placeholder="https://meet.google.com/..."
                  aria-invalid={Boolean(fieldError("meetingUrl")) || undefined}
                  className={inputClass("meetingUrl")}
                  disabled={loading}
                />
                <p className="mt-1 min-h-4 text-xs text-red-500">
                  {fieldError("meetingUrl")}
                </p>
              </div>

              <div>
                <label
                  htmlFor="generate-room"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Phòng
                </label>
                <input
                  id="generate-room"
                  type="text"
                  value={form.room}
                  onChange={(e) => updateField("room", e.target.value)}
                  placeholder="Phòng 101"
                  className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
                  disabled={loading}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-3xl flex-wrap-reverse items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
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
              {loading ? "Đang xử lý..." : "Sinh lịch"}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
