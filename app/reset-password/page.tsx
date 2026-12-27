"use client";

import Link from "next/link";
import { useState } from "react";
import AuthCentered from "@/components/auth/AuthCentered";
import AuthInput from "@/components/auth/AuthInput";
import { useHydrated } from "@/hooks/useHydrated";
import { getApiErrorMessage } from "@/lib/api-error";
import { storage } from "@/lib/storage";
import { authService } from "@/services/auth.service";

export default function ResetPasswordPage() {
  const hydrated = useHydrated();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    // The emailed link is /reset-password#token=...
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    if (!token) {
      setError("Liên kết không hợp lệ. Vui lòng mở lại liên kết trong email.");
      return;
    }
    if (password.length < 8) {
      setError("Mật khẩu mới cần ít nhất 8 ký tự.");
      return;
    }
    if (password !== confirmation) {
      setError("Mật khẩu xác nhận chưa khớp.");
      return;
    }
    setError("");
    setSaving(true);
    try {
      await authService.resetPassword(token, password);
      // Never signed in automatically: also drop any old session in this browser.
      storage.clearAll();
      window.history.replaceState(null, "", window.location.pathname);
      setDone(true);
    } catch (err) {
      setError(getApiErrorMessage(err, "Không thể đặt lại mật khẩu. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthCentered title="Đặt lại mật khẩu" subtitle="Chọn mật khẩu mới cho tài khoản của bạn.">
        {done ? (
          <p role="status" className="mb-6 text-center text-slate-600">
            Đã đổi mật khẩu. Vui lòng đăng nhập bằng mật khẩu mới.
          </p>
        ) : (
          <form method="post" className="mb-2 space-y-5" onSubmit={onSubmit} noValidate>
            <AuthInput
              id="password"
              type="password"
              label="Mật khẩu mới"
              placeholder="Tối thiểu 8 ký tự"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              maxLength={72}
              required
            />
            <AuthInput
              id="confirmation"
              type="password"
              label="Nhập lại mật khẩu mới"
              value={confirmation}
              onChange={(e) => setConfirmation(e.target.value)}
              error={error}
              autoComplete="new-password"
              maxLength={72}
              required
            />
            <button
              type="submit"
              disabled={saving || !hydrated}
              className="ui-btn ui-btn-primary w-full"
            >
              {saving ? "Đang lưu..." : "Đặt lại mật khẩu"}
            </button>
          </form>
        )}
        <Link
          href={done ? "/login" : "/forgot-password"}
          className={`ui-btn ${done ? "ui-btn-primary" : "ui-btn-ghost"} w-full`}
        >
          {done ? "Đăng nhập" : "Yêu cầu liên kết mới"}
        </Link>
    </AuthCentered>
  );
}
