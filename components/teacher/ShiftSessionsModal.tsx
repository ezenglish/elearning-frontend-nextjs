"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarClock, Minus, Plus } from "lucide-react";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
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
          <div className="px-5 pb-5 pt-1">
            <div className="space-y-4">
              <div className="relative isolate flex gap-1 rounded-xl bg-[#E9EEF5] p-1">
                <SlidingThumb />
                <button
                  type="button"
                  aria-pressed={shiftType === "days"}
                  onClick={() => setShiftType("days")}
                  className={`focus-ring min-h-10 flex-1 rounded-lg px-4 text-sm font-semibold ${
                    shiftType === "days"
                      ? "bg-white text-primary-hover"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  disabled={loading}
                >
                  Theo ngày
                </button>
                <button
                  type="button"
                  aria-pressed={shiftType === "hours"}
                  onClick={() => setShiftType("hours")}
                  className={`focus-ring min-h-10 flex-1 rounded-lg px-4 text-sm font-semibold ${
                    shiftType === "hours"
                      ? "bg-white text-primary-hover"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                  disabled={loading}
                >
                  Theo giờ
                </button>
              </div>

              {shiftType === "days" ? (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-900">
                    Số ngày dời
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setDays((d) => Math.max(1, d - 1))}
                      className="ui-btn ui-btn-outline ui-btn-icon"
                      disabled={loading}
                    aria-label="Bớt">
                      <Minus className="h-5 w-5" aria-hidden="true" />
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
                      className="ui-field !w-24 text-center"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setDays((d) => d + 1)}
                      className="ui-btn ui-btn-outline ui-btn-icon"
                      disabled={loading}
                    aria-label="Thêm">
                      <Plus className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <span className="text-sm text-slate-600">ngày</span>
                  </div>
                  <p className="mt-1.5 text-sm text-red-700 empty:hidden">
                    {fieldError}
                  </p>
                </div>
              ) : (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-900">
                    Số giờ dời
                  </label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setHours((h) => Math.max(1, h - 1))}
                      className="ui-btn ui-btn-outline ui-btn-icon"
                      disabled={loading}
                    aria-label="Bớt">
                      <Minus className="h-5 w-5" aria-hidden="true" />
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
                      className="ui-field !w-24 text-center"
                      disabled={loading}
                    />
                    <button
                      type="button"
                      onClick={() => setHours((h) => h + 1)}
                      className="ui-btn ui-btn-outline ui-btn-icon"
                      disabled={loading}
                    aria-label="Thêm">
                      <Plus className="h-5 w-5" aria-hidden="true" />
                    </button>
                    <span className="text-sm text-slate-600">giờ</span>
                  </div>
                  <p className="mt-1.5 text-sm text-red-700 empty:hidden">
                    {fieldError}
                  </p>
                </div>
              )}

              <div className="rounded-xl bg-primary-light p-4 text-sm text-slate-900">
                {totalSessions
                  ? `${totalSessions} buổi chưa học sau Buổi ${sessionInfo?.orderIndex} sẽ được dời lịch. Buổi ${sessionInfo?.orderIndex} giữ nguyên.`
                  : `Không có buổi nào sau Buổi ${sessionInfo?.orderIndex} để dời.`}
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
              disabled={loading || !totalSessions}
              className="ui-btn ui-btn-primary"
            >
              {loading ? "Đang xử lý..." : "Dời lịch"}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
