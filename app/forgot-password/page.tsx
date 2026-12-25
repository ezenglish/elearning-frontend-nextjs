"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import AuthCard from "@/components/auth/AuthCard";
import AuthInput from "@/components/auth/AuthInput";
import AuthCentered from "@/components/auth/AuthCentered";
import { notify } from "@/lib/notify";
import { getApiErrorMessage } from "@/lib/api-error";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const error = useMemo(() => {
    if (!email.trim()) return "Vui lòng nhập email.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return "Email chưa đúng định dạng.";
    return "";
  }, [email]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    if (error) return;

    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      notify.success(
        "Liên kết đặt lại mật khẩu đã được gửi. Vui lòng kiểm tra hộp thư của bạn."
      );
    } catch (error) {
      notify.error(
        getApiErrorMessage(
          error,
          "Không thể gửi liên kết đặt lại mật khẩu. Vui lòng thử lại."
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCentered
      title="Quên mật khẩu"
      subtitle="Nhập email để nhận hướng dẫn đặt lại mật khẩu."
    >
      <AuthCard>
        <form className="space-y-1" onSubmit={onSubmit} noValidate>
          <AuthInput
            id="email"
            name="email"
            type="email"
            label="Email"
            placeholder="ban@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched(true)}
            error={touched ? error : ""}
            autoComplete="email"
            required
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 h-12 w-full rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
          >
            {isSubmitting
              ? "Đang gửi liên kết..."
              : "Gửi liên kết đặt lại mật khẩu"}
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
    </AuthCentered>
  );
}
