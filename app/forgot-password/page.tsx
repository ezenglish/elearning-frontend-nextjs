"use client";

import Link from "next/link";
import { useState } from "react";
import AuthCard from "@/components/auth/AuthCard";
import AuthCentered from "@/components/auth/AuthCentered";
import AuthInput from "@/components/auth/AuthInput";
import { useHydrated } from "@/hooks/useHydrated";
import { getApiErrorMessage } from "@/lib/api-error";
import { authService } from "@/services/auth.service";

export default function ForgotPasswordPage() {
  const hydrated = useHydrated();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Email chưa đúng định dạng.");
      return;
    }
    setError("");
    setSending(true);
    try {
      await authService.forgotPassword(email.trim());
      setSent(true);
    } catch (err) {
      setError(getApiErrorMessage(err, "Không thể gửi yêu cầu. Vui lòng thử lại."));
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthCentered
      title="Quên mật khẩu"
      subtitle="Nhập email của bạn để nhận liên kết đặt lại mật khẩu."
    >
      <AuthCard>
        {sent ? (
          <p role="status" className="text-sm leading-6 text-slate-600">
            Nếu email này có tài khoản, chúng tôi đã gửi liên kết đặt lại mật khẩu. Liên kết có hiệu
            lực trong 30 phút và chỉ dùng được một lần. Nếu chưa thấy, hãy kiểm tra cả hộp thư rác.
          </p>
        ) : (
          <form method="post" onSubmit={onSubmit} noValidate>
            <AuthInput
              id="email"
              type="email"
              label="Email"
              placeholder="ban@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={error}
              autoComplete="email"
              required
            />
            <button
              type="submit"
              disabled={sending || !hydrated}
              className="mt-3 w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
            >
              {sending ? "Đang gửi..." : "Gửi liên kết"}
            </button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-slate-600">
          <Link href="/login" className="font-semibold text-blue-600 transition hover:text-blue-700">
            Quay lại đăng nhập
          </Link>
        </p>
      </AuthCard>
    </AuthCentered>
  );
}
