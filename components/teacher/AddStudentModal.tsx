"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { UserPlus } from "lucide-react";
import FullscreenModal, {
  FULLSCREEN_MODAL_CLOSE_MS,
} from "@/components/ui/FullscreenModal";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { classService } from "@/services/class";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  onSuccess: () => void;
}

export default function AddStudentModal({
  isOpen,
  onClose,
  classId,
  onSuccess,
}: AddStudentModalProps) {
  const confirm = useConfirm();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState("");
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
      setEmail("");
      setTouched(false);
      setServerError("");
      setIsClosing(false);
      isConfirmingCloseRef.current = false;
    }
  }, [isOpen]);

  const hasUnsavedChanges = email.trim().length > 0;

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
          "Bạn đã nhập email học viên nhưng chưa thêm vào lớp. Nếu đóng bây giờ, nội dung sẽ bị mất.",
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

  const clientError = !email.trim()
    ? "Vui lòng nhập email học viên."
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? "Email không đúng định dạng."
      : "";
  const error = serverError || (touched ? clientError : "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (clientError || loading) return;

    setLoading(true);
    setServerError("");

    try {
      await classService.addStudentByEmail(classId, { email: email.trim() });
      notify.success("Đã thêm học viên vào lớp.");
      setEmail("");
      setTouched(false);
      onSuccess();
      closeWithAnimation();
    } catch (err: unknown) {
      const mapped = getApiFieldErrors(err);
      if (mapped.email) {
        setServerError(mapped.email);
      } else if (mapped.email_address) {
        setServerError(mapped.email_address);
      } else {
        notify.error(
          getApiErrorMessage(err, "Không thể thêm học viên. Vui lòng thử lại.")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <FullscreenModal
      title="Thêm học viên"
      subtitle="Mời học viên vào lớp bằng địa chỉ email"
      icon={<UserPlus className="h-5 w-5" aria-hidden="true" />}
      onClose={requestClose}
      closing={isClosing}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col overflow-hidden"
      >
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="soft-card rounded-2xl border border-slate-200 p-6">
              <div>
                <label
                  htmlFor="add-student-email"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Email học viên <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="add-student-email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setServerError("");
                  }}
                  onBlur={() => setTouched(true)}
                  placeholder="nhapemail@example.com"
                  aria-invalid={Boolean(error) || undefined}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 ${
                    error
                      ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20"
                      : "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20"
                  }`}
                  disabled={loading}
                />
                {error ? (
                  <p className="mt-1.5 text-sm text-red-500">{error}</p>
                ) : null}
                <p className="mt-2 text-xs text-slate-500">
                  Học viên cần có tài khoản với email này để được thêm vào lớp.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-xl flex-wrap-reverse items-center justify-end gap-3 px-4 py-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={requestClose}
              className="rounded-xl border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 disabled:opacity-50"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Đang thêm..." : "Thêm học viên"}
            </button>
          </div>
        </div>
      </form>
    </FullscreenModal>
  );
}
