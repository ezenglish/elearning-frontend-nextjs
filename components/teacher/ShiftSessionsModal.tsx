"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarClock } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface ShiftSessionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShift: (data: { days?: number; hours?: number }) => Promise<void>;
  sessionInfo?: {
    orderIndex: number;
    lessonPlanTitle?: string;
  };
  totalSessions: number;
}

type ShiftType = "days" | "hours";

export default function ShiftSessionsModal({
  isOpen,
  onClose,
  onShift,
  sessionInfo,
  totalSessions,
}: ShiftSessionsModalProps) {
  const confirm = useConfirm();
  const [shiftType, setShiftType] = useState<ShiftType>("days");
  const [days, setDays] = useState(7);
  const [hours, setHours] = useState(2);
  const [loading, setLoading] = useState(false);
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
    if (!isOpen) {
      setShiftType("days");
      setDays(7);
      setHours(2);
      setTouched(false);
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen]);

  const hasUnsavedChanges =
    shiftType !== "days" || days !== 7 || hours !== 2;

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

  useFullscreenModal({ open: isOpen, onRequestClose: requestClose });

  const activeValue = shiftType === "days" ? days : hours;
  const validationError =
    !Number.isFinite(activeValue) || activeValue < 1
      ? shiftType === "days"
        ? "Số ngày dời phải lớn hơn 0."
        : "Số giờ dời phải lớn hơn 0."
      : "";
  const fieldError = touched ? validationError : "";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (validationError || loading) return;
    setLoading(true);
    try {
      if (shiftType === "days") {
        await onShift({ days });
      } else {
        await onShift({ hours });
      }
      closeWithAnimation();
    } catch (error) {
      console.error("Failed to shift sessions", error);
      notify.error(
        getApiErrorMessage(error, "Dời lịch thất bại. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const subtitle = sessionInfo
    ? `${totalSessions} buổi sau Buổi ${sessionInfo.orderIndex}`
    : undefined;

  return (
    <FullscreenModal
      title="Dời các buổi sau"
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
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShiftType("days")}
                  className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                    shiftType === "days"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                  disabled={loading}
                >
                  Theo ngày
                </button>
                <button
                  type="button"
                  onClick={() => setShiftType("hours")}
                  className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                    shiftType === "hours"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                  disabled={loading}
                >
                  Theo giờ
                </button>
              </div>

              {shiftType === "days" ? (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Số ngày dời
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDays((d) => Math.max(1, d - 1))}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
                      disabled={loading}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={days}
                      onChange={(e) => {
                        setTouched(true);
                        setDays(parseInt(e.target.value) || 0);
                      }}
                      min={1}
                      aria-invalid={Boolean(fieldError) || undefined}
                      className={`w-20 rounded-lg border px-3 py-2 text-center text-sm focus:outline-none focus:ring-1 ${
                        fieldError
                          ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400"
                          : "border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                      }`}
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setDays((d) => d + 1)}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
                      disabled={loading}
                    >
                      +
                    </button>
                    <span className="text-sm text-slate-500">ngày</span>
                  </div>
                  <p className="mt-1 min-h-4 text-xs text-red-500">
                    {fieldError}
                  </p>
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Số giờ dời
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setHours((h) => Math.max(1, h - 1))}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
                      disabled={loading}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={hours}
                      onChange={(e) => {
                        setTouched(true);
                        setHours(parseInt(e.target.value) || 0);
                      }}
                      min={1}
                      aria-invalid={Boolean(fieldError) || undefined}
                      className={`w-20 rounded-lg border px-3 py-2 text-center text-sm focus:outline-none focus:ring-1 ${
                        fieldError
                          ? "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-red-400"
                          : "border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                      }`}
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setHours((h) => h + 1)}
                      className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium hover:bg-slate-200"
                      disabled={loading}
                    >
                      +
                    </button>
                    <span className="text-sm text-slate-500">giờ</span>
                  </div>
                  <p className="mt-1 min-h-4 text-xs text-red-500">
                    {fieldError}
                  </p>
                </div>
              )}

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
                {totalSessions
                  ? `⚠️ ${totalSessions} buổi chưa học sau Buổi ${sessionInfo?.orderIndex} sẽ được dời lịch. Buổi ${sessionInfo?.orderIndex} giữ nguyên.`
                  : `Không có buổi nào sau Buổi ${sessionInfo?.orderIndex} để dời.`}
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
              disabled={loading || !totalSessions}
              className="rounded-xl bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Đang xử lý..." : "Dời lịch"}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
