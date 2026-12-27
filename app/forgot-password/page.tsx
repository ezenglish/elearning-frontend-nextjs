"use client";

import Link from "next/link";
import { useState } from "react";
import AuthCentered from "@/components/auth/AuthCentered";
import AuthInput from "@/components/auth/AuthInput";
import { useHydrated } from "@/hooks/useHydrated";
import { MailCheck } from "lucide-react";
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
      title={sent ? "Kiểm tra email của bạn" : "Quên mật khẩu"}
      subtitle={sent ? undefined : "Nhập email để nhận liên kết đặt lại mật khẩu."}
    >
        {sent ? (
          <div role="status" className="mb-6 flex flex-col items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary-hover">
              <MailCheck className="h-7 w-7" aria-hidden="true" />
            </span>
            <p className="text-slate-600">
              Nếu email này có tài khoản, chúng tôi đã gửi liên kết đặt lại mật khẩu. Liên kết có hiệu lực
              trong 30 phút và chỉ dùng được một lần.
            </p>
            <p className="text-sm text-slate-600">Chưa thấy? Hãy kiểm tra cả hộp thư rác.</p>
          </div>
        ) : (
          <form method="post" className="mb-2 space-y-5" onSubmit={onSubmit} noValidate>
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
              className="ui-btn ui-btn-primary w-full"
            >
              {sending ? "Đang gửi..." : "Gửi liên kết"}
            </button>
          </form>
        )}
        <Link href="/login" className={`ui-btn ${sent ? "ui-btn-outline" : "ui-btn-ghost"} w-full`}>
          Quay lại đăng nhập
        </Link>
    </AuthCentered>
  );
}
