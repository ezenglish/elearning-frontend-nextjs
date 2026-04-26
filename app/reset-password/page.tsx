"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import AuthCard from "@/components/auth/AuthCard";
import AuthInput from "@/components/auth/AuthInput";
import AuthLayout from "@/components/auth/AuthLayout";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const errors = useMemo(() => {
    const next: Record<string, string> = {};
    if (!password.trim()) next.password = "Vui lòng nhập mật khẩu mới.";
    else if (password.length < 8) next.password = "Mật khẩu cần ít nhất 8 ký tự.";
    if (!confirmPassword.trim())
      next.confirmPassword = "Vui lòng xác nhận mật khẩu mới.";
    else if (password !== confirmPassword)
      next.confirmPassword = "Mật khẩu xác nhận chưa khớp.";
    return next;
  }, [password, confirmPassword]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({ password: true, confirmPassword: true });
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    setSuccessMessage("");
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccessMessage("Cập nhật mật khẩu thành công. Bạn có thể đăng nhập lại.");
      setPassword("");
      setConfirmPassword("");
      setTouched({});
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Đặt lại mật khẩu"
      subtitle="Tạo mật khẩu mới để tiếp tục học tập an toàn."
      quote="Nền tảng chuyên nghiệp giúp mình quản lý tài khoản nhanh và bảo mật."
    >
      <AuthCard>
        <form className="space-y-1" onSubmit={onSubmit} noValidate>
          <AuthInput
            id="new-password"
            name="new-password"
            type="password"
            label="Mật khẩu mới"
            placeholder="Tối thiểu 8 ký tự"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
            error={touched.password ? errors.password : ""}
            autoComplete="new-password"
            required
          />

          <AuthInput
            id="confirm-password"
            name="confirm-password"
            type="password"
            label="Xác nhận mật khẩu"
            placeholder="Nhập lại mật khẩu mới"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onBlur={() =>
              setTouched((prev) => ({ ...prev, confirmPassword: true }))
            }
            error={touched.confirmPassword ? errors.confirmPassword : ""}
            autoComplete="new-password"
            required
          />

          <p className="min-h-5 pt-2 text-xs text-green-600">{successMessage}</p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 h-12 w-full rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
          >
            {isSubmitting ? "Đang cập nhật..." : "Cập nhật mật khẩu"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          <Link
            href="/login"
            className="font-semibold text-blue-600 transition hover:text-blue-700"
          >
            Quay lại đăng nhập
          </Link>
        </p>
      </AuthCard>
    </AuthLayout>
  );
}
