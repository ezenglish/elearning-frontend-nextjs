"use client";

import { useMemo, useState } from "react";
import { notify } from "@/lib/notify";
import { getApiErrorMessage } from "@/lib/api-error";
import { authService } from "@/services/auth.service";

type PasswordField = "currentPassword" | "newPassword" | "confirmPassword";

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState<Record<PasswordField, boolean>>({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });
  const [isUpdating, setIsUpdating] = useState(false);

  const errors = useMemo(() => {
    const next: Partial<Record<PasswordField, string>> = {};
    if (!currentPassword) {
      next.currentPassword = "Vui lòng nhập mật khẩu hiện tại.";
    }
    if (!newPassword) {
      next.newPassword = "Vui lòng nhập mật khẩu mới.";
    } else if (newPassword.length < 8) {
      next.newPassword = "Mật khẩu mới cần ít nhất 8 ký tự.";
    } else if (newPassword === currentPassword) {
      next.newPassword = "Mật khẩu mới phải khác mật khẩu hiện tại.";
    }
    if (!confirmPassword) {
      next.confirmPassword = "Vui lòng xác nhận mật khẩu mới.";
    } else if (newPassword !== confirmPassword) {
      next.confirmPassword = "Mật khẩu xác nhận chưa khớp.";
    }
    return next;
  }, [currentPassword, newPassword, confirmPassword]);

  const touch = (field: PasswordField) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const fieldError = (field: PasswordField) =>
    touched[field] ? errors[field] ?? "" : "";

  const onUpdatePassword = async () => {
    setTouched({
      currentPassword: true,
      newPassword: true,
      confirmPassword: true,
    });
    if (Object.keys(errors).length > 0) return;

    setIsUpdating(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      notify.success("Cập nhật mật khẩu thành công.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTouched({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
      });
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể cập nhật mật khẩu. Vui lòng thử lại.")
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <section className="soft-card p-5 sm:p-6">
      <h2 className="text-xl font-bold tracking-tight text-slate-900">Đổi mật khẩu</h2>
      <p className="mt-1 text-sm text-slate-600">
        Đảm bảo mật khẩu đủ mạnh để bảo vệ tài khoản của bạn.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Mật khẩu hiện tại
          </span>
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            onBlur={() => touch("currentPassword")}
            aria-invalid={Boolean(fieldError("currentPassword")) || undefined}
            autoComplete="current-password"
            className="ui-field h-12"
          />
          <span className="mt-1.5 block min-h-5 text-sm text-red-700">
            {fieldError("currentPassword")}
          </span>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Mật khẩu mới
          </span>
          <input
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            onBlur={() => touch("newPassword")}
            aria-invalid={Boolean(fieldError("newPassword")) || undefined}
            autoComplete="new-password"
            className="ui-field h-12"
          />
          <span className="mt-1.5 block min-h-5 text-sm text-red-700">
            {fieldError("newPassword")}
          </span>
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-slate-700">
            Xác nhận mật khẩu mới
          </span>
          <input
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            onBlur={() => touch("confirmPassword")}
            aria-invalid={Boolean(fieldError("confirmPassword")) || undefined}
            autoComplete="new-password"
            className="ui-field h-12"
          />
          <span className="mt-1.5 block min-h-5 text-sm text-red-700">
            {fieldError("confirmPassword")}
          </span>
        </label>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={onUpdatePassword}
          disabled={isUpdating}
          className="ui-btn ui-btn-primary ui-btn-lg"
        >
          {isUpdating ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </button>
      </div>
    </section>
  );
}
