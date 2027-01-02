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
          <div className="px-5 pb-5 pt-1">
            <div>
              <div>
                <label
                  htmlFor="add-student-email"
                  className="mb-2 block text-sm font-semibold text-slate-900"
                >
                  Email học viên <span className="text-red-700">*</span>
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
                  placeholder="hocvien@example.com"
                  aria-invalid={Boolean(error) || undefined}
                  className="ui-field"
                  disabled={loading}
                />
                {error ? (
                  <p className="mt-1.5 text-sm text-red-700">{error}</p>
                ) : null}
                <p className="mt-2 text-sm text-slate-600">
                  Học viên cần có tài khoản với email này.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-border">
          <div className="flex flex-col-reverse gap-3 px-5 py-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={requestClose}
              className="ui-btn ui-btn-outline"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="ui-btn ui-btn-primary"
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
