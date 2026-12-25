"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PencilLine } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { ClassSessionItem } from "@/types/class";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface EditSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (data: {
    sessionDate?: string;
    startTime?: string;
    endTime?: string;
    room?: string;
    meetingUrl?: string;
  }) => Promise<void>;
  session: ClassSessionItem | null;
}

type FieldKey = "sessionDate" | "startTime" | "endTime" | "meetingUrl";

type FormState = {
  sessionDate: string;
  startTime: string;
  endTime: string;
  room: string;
  meetingUrl: string;
};

const BASE_INPUT_CLASS =
  "w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2";
const NORMAL_INPUT_CLASS =
  "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20";
const INVALID_INPUT_CLASS =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400/20";

function formatTimeForInput(timeStr: string): string {
  if (timeStr.includes("T")) {
    const date = new Date(timeStr);
    const hours = date.getUTCHours().toString().padStart(2, "0");
    const minutes = date.getUTCMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
  }
  return timeStr;
}

function buildInitialForm(session: ClassSessionItem | null): FormState {
  if (!session) {
    return {
      sessionDate: "",
      startTime: "19:00",
      endTime: "21:00",
      room: "",
      meetingUrl: "",
    };
  }
  return {
    sessionDate: session.sessionDate
      ? new Date(session.sessionDate).toISOString().split("T")[0]
      : "",
    startTime: session.startTime
      ? formatTimeForInput(session.startTime)
      : "19:00",
    endTime: session.endTime ? formatTimeForInput(session.endTime) : "21:00",
    room: session.room || "",
    meetingUrl: session.meetingUrl || "",
  };
}

export default function EditSessionModal({
  isOpen,
  onClose,
  onUpdate,
  session,
}: EditSessionModalProps) {
  const confirm = useConfirm();
  const initialForm = useMemo(() => buildInitialForm(session), [session]);
  const [form, setForm] = useState<FormState>(() => buildInitialForm(session));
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

  // Populate form each time the modal opens or the selected session changes.
  useEffect(() => {
    if (isOpen && session) {
      setForm(initialForm);
      setTouched({});
    }
    if (!isOpen) {
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen, session, initialForm]);

  const hasUnsavedChanges =
    form.sessionDate !== initialForm.sessionDate ||
    form.startTime !== initialForm.startTime ||
    form.endTime !== initialForm.endTime ||
    form.room !== initialForm.room ||
    form.meetingUrl !== initialForm.meetingUrl;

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
  }, [closeWithAnimation, confirm, hasUnsavedChanges, loading]);

  useFullscreenModal({ open: isOpen && Boolean(session), onRequestClose: requestClose });

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!form.sessionDate.trim()) next.sessionDate = "Vui lòng chọn ngày học.";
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

  if (!isOpen || !session) return null;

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
    setTouched({
      sessionDate: true,
      startTime: true,
      endTime: true,
      meetingUrl: true,
    });
    if (Object.keys(errors).length > 0 || loading) return;

    setLoading(true);
    try {
      await onUpdate({
        sessionDate: form.sessionDate,
        startTime: form.startTime,
        endTime: form.endTime || undefined,
        room: form.room || undefined,
        meetingUrl: form.meetingUrl || undefined,
      });
      closeWithAnimation();
    } catch (error) {
      console.error("Failed to update session", error);
      notify.error(
        getApiErrorMessage(error, "Cập nhật buổi học thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <FullscreenModal
      title="Chỉnh sửa buổi học"
      subtitle={
        session.sessionType === "EXTRA"
          ? "⭐ Buổi bổ sung"
          : `📘 Buổi ${session.orderIndex}`
      }
      icon={<PencilLine className="h-5 w-5" aria-hidden="true" />}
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
                  htmlFor="edit-class-session-date"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Ngày <span className="text-red-500">*</span>
                </label>
                <input
                  id="edit-class-session-date"
                  type="date"
                  value={form.sessionDate}
                  onChange={(e) => updateField("sessionDate", e.target.value)}
                  onBlur={() => touch("sessionDate")}
                  aria-invalid={Boolean(fieldError("sessionDate")) || undefined}
                  className={inputClass("sessionDate")}
                  disabled={loading}
                />
                <p className="mt-1 min-h-4 text-xs text-red-500">
                  {fieldError("sessionDate")}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="edit-class-session-start"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Giờ bắt đầu <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="edit-class-session-start"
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
                    htmlFor="edit-class-session-end"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Giờ kết thúc
                  </label>
                  <input
                    id="edit-class-session-end"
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
                  htmlFor="edit-class-session-meeting-url"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Meeting Link
                </label>
                <input
                  id="edit-class-session-meeting-url"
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
                  htmlFor="edit-class-session-room"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Phòng
                </label>
                <input
                  id="edit-class-session-room"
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
