"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import AuthCard from "@/components/auth/AuthCard";
import AuthInput from "@/components/auth/AuthInput";
import AuthLayout from "@/components/auth/AuthLayout";

type RegisterForm = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export default function RegisterPage() {
  const [form, setForm] = useState<RegisterForm>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptedTerms: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = useMemo(() => {
    const next: Record<string, string> = {};
    if (!form.fullName.trim()) next.fullName = "Vui lòng nhập họ và tên.";
    if (!form.email.trim()) next.email = "Vui lòng nhập email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = "Email chưa đúng định dạng.";
    if (!form.password.trim()) next.password = "Vui lòng nhập mật khẩu.";
    else if (form.password.length < 8)
      next.password = "Mật khẩu cần ít nhất 8 ký tự.";
    if (!form.confirmPassword.trim())
      next.confirmPassword = "Vui lòng xác nhận mật khẩu.";
    else if (form.password !== form.confirmPassword)
      next.confirmPassword = "Mật khẩu xác nhận chưa khớp.";
    if (!form.acceptedTerms)
      next.acceptedTerms = "Bạn cần đồng ý điều khoản để tiếp tục.";
    return next;
  }, [form]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      fullName: true,
      email: true,
      password: true,
      confirmPassword: true,
      acceptedTerms: true,
    });
    if (Object.keys(errors).length > 0) return;

    setApiError("");
    setIsSubmitting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setApiError("Đăng ký demo thành công. Vui lòng xác minh email để tiếp tục.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Tạo tài khoản mới"
      subtitle="Bắt đầu học tiếng Anh ngay hôm nay."
      quote="Từ mất gốc đến giao tiếp tự tin chỉ sau vài tháng học đúng phương pháp."
    >
      <AuthCard>
        <form className="space-y-1" onSubmit={onSubmit} noValidate>
          <AuthInput
            id="fullName"
            name="fullName"
            label="Họ và tên"
            placeholder="Nguyễn Văn A"
            value={form.fullName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, fullName: e.target.value }))
            }
            onBlur={() => setTouched((prev) => ({ ...prev, fullName: true }))}
            error={touched.fullName ? errors.fullName : ""}
            autoComplete="name"
            required
          />

          <AuthInput
            id="email"
            name="email"
            type="email"
            label="Email"
            placeholder="ban@email.com"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
            error={touched.email ? errors.email : ""}
            autoComplete="email"
            required
          />

          <AuthInput
            id="password"
            name="password"
            type="password"
            label="Mật khẩu"
            placeholder="Tối thiểu 8 ký tự"
            value={form.password}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, password: e.target.value }))
            }
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
            error={touched.password ? errors.password : ""}
            autoComplete="new-password"
            required
          />

          <AuthInput
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            label="Xác nhận mật khẩu"
            placeholder="Nhập lại mật khẩu"
            value={form.confirmPassword}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
            }
            onBlur={() =>
              setTouched((prev) => ({ ...prev, confirmPassword: true }))
            }
            error={touched.confirmPassword ? errors.confirmPassword : ""}
            autoComplete="new-password"
            required
          />

          <div className="pt-1">
            <label className="inline-flex cursor-pointer items-start gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.acceptedTerms}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, acceptedTerms: e.target.checked }))
                }
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, acceptedTerms: true }))
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-300"
              />
              Tôi đồng ý điều khoản sử dụng
            </label>
            <p className="mt-1.5 min-h-5 text-xs text-red-500">
              {touched.acceptedTerms ? errors.acceptedTerms : ""}
            </p>
          </div>

          <p className="min-h-5 pt-1 text-xs text-blue-600">{apiError}</p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 h-12 w-full rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
          >
            {isSubmitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Đã có tài khoản?{" "}
          <Link
            href="/login"
            className="font-semibold text-blue-600 transition hover:text-blue-700"
          >
            Đăng nhập
          </Link>
        </p>
      </AuthCard>
    </AuthLayout>
  );
}
