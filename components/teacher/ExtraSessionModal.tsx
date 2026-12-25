"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarPlus } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface ExtraSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: {
    title?: string;
    description?: string;
    date: string;
    time: string;
    room?: string;
    meetingUrl?: string;
  }) => Promise<void>;
}

type FieldKey = "date" | "time" | "meetingUrl";

const BASE_INPUT_CLASS =
  "w-full rounded-xl border px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:ring-2";
const NORMAL_INPUT_CLASS =
  "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20";
const INVALID_INPUT_CLASS =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400/20";

export default function ExtraSessionModal({
  isOpen,
  onClose,
  onCreate,
}: ExtraSessionModalProps) {
  const confirm = useConfirm();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("19:00");
  const [room, setRoom] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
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
      setTitle("");
      setDescription("");
      setDate("");
      setTime("19:00");
      setRoom("");
      setMeetingUrl("");
      setTouched({});
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen]);

  const hasUnsavedChanges =
    title.trim().length > 0 ||
    description.trim().length > 0 ||
    date.trim().length > 0 ||
    time !== "19:00" ||
    room.trim().length > 0 ||
    meetingUrl.trim().length > 0;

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
          "Bạn có thông tin buổi bổ sung chưa được lưu. Nếu đóng bây giờ, các thay đổi sẽ bị mất.",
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
    if (!date.trim()) next.date = "Vui lòng chọn ngày học.";
    if (!time.trim()) next.time = "Vui lòng chọn giờ học.";
    if (meetingUrl.trim() && !/^https?:\/\/\S+$/i.test(meetingUrl.trim())) {
      next.meetingUrl = "Meeting link phải bắt đầu bằng http:// hoặc https://.";
    }
    return next;
  }, [date, time, meetingUrl]);

  const touch = (field: FieldKey) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const fieldError = (field: FieldKey) =>
    touched[field] ? errors[field] ?? "" : "";

  const inputClass = (field: FieldKey) =>
    `${BASE_INPUT_CLASS} ${
      fieldError(field) ? INVALID_INPUT_CLASS : NORMAL_INPUT_CLASS
    }`;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ date: true, time: true, meetingUrl: true });
    if (Object.keys(errors).length > 0 || loading) return;

    setLoading(true);
    try {
      await onCreate({
        title: title || undefined,
        description: description || undefined,
        date,
        time,
        room: room || undefined,
        meetingUrl: meetingUrl || undefined,
      });
      setTitle("");
      setDescription("");
      setDate("");
      setTime("19:00");
      setRoom("");
      setMeetingUrl("");
      setTouched({});
      closeWithAnimation();
    } catch (error) {
      console.error("Failed to create extra session", error);
      notify.error(
        getApiErrorMessage(error, "Tạo buổi bổ sung thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <FullscreenModal
      title="Buổi bổ sung"
      subtitle="Thêm buổi học ngoài lộ trình vào lịch lớp"
      icon={<CalendarPlus className="h-5 w-5" aria-hidden="true" />}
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
                  htmlFor="extra-session-title"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Tên buổi học
                </label>
                <input
                  id="extra-session-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Review Grammar"
                  className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  htmlFor="extra-session-description"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Mô tả
                </label>
                <textarea
                  id="extra-session-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Nội dung buổi học..."
                  rows={3}
                  className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
                  disabled={loading}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="extra-session-date"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Ngày <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="extra-session-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    onBlur={() => touch("date")}
                    aria-invalid={Boolean(fieldError("date")) || undefined}
                    className={inputClass("date")}
                    disabled={loading}
                  />
                  <p className="mt-1 min-h-4 text-xs text-red-500">
                    {fieldError("date")}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="extra-session-time"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Giờ <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="extra-session-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    onBlur={() => touch("time")}
                    aria-invalid={Boolean(fieldError("time")) || undefined}
                    className={inputClass("time")}
                    disabled={loading}
                  />
                  <p className="mt-1 min-h-4 text-xs text-red-500">
                    {fieldError("time")}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="extra-session-meeting-url"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Meeting Link
                </label>
                <input
                  id="extra-session-meeting-url"
                  type="url"
                  value={meetingUrl}
                  onChange={(e) => setMeetingUrl(e.target.value)}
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
                  htmlFor="extra-session-room"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Phòng
                </label>
                <input
                  id="extra-session-room"
                  type="text"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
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
