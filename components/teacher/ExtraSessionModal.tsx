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
      width={540}
      title="Thêm buổi bổ sung"
      subtitle="Buổi học ngoài lộ trình của khóa."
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
          <div className="px-5 pb-5 pt-1">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="extra-session-title"
                  className="mb-2 block text-sm font-semibold text-slate-900"
                >
                  Tên buổi học
                </label>
                <input
                  id="extra-session-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Ôn ngữ pháp"
                  className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  htmlFor="extra-session-description"
                  className="mb-2 block text-sm font-semibold text-slate-900"
                >
                  Nội dung
                </label>
                <textarea
                  id="extra-session-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Buổi này học gì?"
                  rows={3}
                  className={`${BASE_INPUT_CLASS} ${NORMAL_INPUT_CLASS}`}
                  disabled={loading}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="extra-session-date"
                    className="mb-2 block text-sm font-semibold text-slate-900"
                  >
                    Ngày <span className="text-red-700">*</span>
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
                  <p className="mt-1.5 text-sm text-red-700 empty:hidden">
                    {fieldError("date")}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="extra-session-time"
                    className="mb-2 block text-sm font-semibold text-slate-900"
                  >
                    Giờ <span className="text-red-700">*</span>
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
                  <p className="mt-1.5 text-sm text-red-700 empty:hidden">
                    {fieldError("time")}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="extra-session-meeting-url"
                  className="mb-2 block text-sm font-semibold text-slate-900"
                >
                  Link học trực tuyến
                </label>
                <input
                  id="extra-session-meeting-url"
                  type="url"
                  value={meetingUrl}
                  onChange={(e) => setMeetingUrl(e.target.value)}
                  onBlur={() => touch("meetingUrl")}
                  placeholder="https://meet.google.com/"
                  aria-invalid={Boolean(fieldError("meetingUrl")) || undefined}
                  className={inputClass("meetingUrl")}
                  disabled={loading}
                />
                <p className="mt-1.5 text-sm text-red-700 empty:hidden">
                  {fieldError("meetingUrl")}
                </p>
              </div>

              <div>
                <label
                  htmlFor="extra-session-room"
                  className="mb-2 block text-sm font-semibold text-slate-900"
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

        <div className="shrink-0 border-t border-border">
          <div className="flex flex-col-reverse gap-3 px-5 py-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={requestClose}
              disabled={loading}
              className="ui-btn ui-btn-outline"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="ui-btn ui-btn-primary"
            >
              {loading ? "Đang xử lý..." : "Thêm buổi"}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
