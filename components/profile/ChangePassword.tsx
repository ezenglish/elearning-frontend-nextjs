"use client";

import { useMemo, useState } from "react";
import AuthInput from "@/components/auth/AuthInput";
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

  const onUpdatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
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
    <form onSubmit={onUpdatePassword} noValidate className="soft-card space-y-5 p-6">
      <h2 className="text-lg font-bold text-slate-900">Đổi mật khẩu</h2>
      <AuthInput
        id="currentPassword"
        type="password"
        label="Mật khẩu hiện tại"
        value={currentPassword}
        onChange={(event) => setCurrentPassword(event.target.value)}
        onBlur={() => touch("currentPassword")}
        error={fieldError("currentPassword")}
        autoComplete="current-password"
      />
      <AuthInput
        id="newPassword"
        type="password"
        label="Mật khẩu mới"
        placeholder="Tối thiểu 8 ký tự"
        value={newPassword}
        onChange={(event) => setNewPassword(event.target.value)}
        onBlur={() => touch("newPassword")}
        error={fieldError("newPassword")}
        autoComplete="new-password"
      />
      <AuthInput
        id="confirmPassword"
        type="password"
        label="Xác nhận mật khẩu mới"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        onBlur={() => touch("confirmPassword")}
        error={fieldError("confirmPassword")}
        autoComplete="new-password"
      />
      <button type="submit" disabled={isUpdating} className="ui-btn ui-btn-primary w-full sm:w-auto">
        {isUpdating ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
      </button>
    </form>
  );
}
