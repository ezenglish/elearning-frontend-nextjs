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

  const inputClass = (invalid: boolean) =>
    `h-12 w-full rounded-xl border px-4 text-sm text-slate-900 outline-none transition focus:ring-2 ${
      invalid
        ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-200"
        : "border-slate-300 focus:border-blue-500 focus:ring-blue-200"
    }`;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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
            className={inputClass(Boolean(fieldError("currentPassword")))}
          />
          <span className="mt-1.5 block min-h-4 text-xs text-red-500">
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
            className={inputClass(Boolean(fieldError("newPassword")))}
          />
          <span className="mt-1.5 block min-h-4 text-xs text-red-500">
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
            className={inputClass(Boolean(fieldError("confirmPassword")))}
          />
          <span className="mt-1.5 block min-h-4 text-xs text-red-500">
            {fieldError("confirmPassword")}
          </span>
        </label>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={onUpdatePassword}
          disabled={isUpdating}
          className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
        >
          {isUpdating ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
        </button>
      </div>
    </section>
  );
}
