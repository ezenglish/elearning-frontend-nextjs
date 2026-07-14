"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AuthCard from "@/components/auth/AuthCard";
import AuthInput from "@/components/auth/AuthInput";
import SocialLogin from "@/components/auth/SocialLogin";
import AuthCentered from "@/components/auth/AuthCentered";
import { authService } from "@/src/services/auth.service"; 
import { storage } from "@/src/lib/storage";

type LoginForm = {
  email: string;
  password: string;
  remember: boolean;
};

function normalizeRole(role: unknown): string {
  return typeof role === "string" ? role.trim().toLowerCase() : "";
}

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
    remember: false,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const errors = useMemo(() => {
    const next: Record<string, string> = {};

    if (!form.email.trim()) next.email = "Vui lòng nhập email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      next.email = "Email chưa đúng định dạng.";

    if (!form.password.trim()) next.password = "Vui lòng nhập mật khẩu.";
    else if (form.password.length < 6)
      next.password = "Mật khẩu tối thiểu 6 ký tự.";

    return next;
  }, [form.email, form.password]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setTouched({ email: true, password: true });

    if (Object.keys(errors).length > 0) return;

    setApiError("");
    setIsSubmitting(true);

    try {
      const data = await authService.login({
        email: form.email,
        password: form.password,
      });

      storage.setToken(data.access_token);
      storage.setUser(data.user);

      const role = normalizeRole(data?.user?.roles?.[0]);
      if (role === "student") router.push("/dashboard/student");
      else if (role === "teacher") router.push("/dashboard/teacher");
      else if (role === "admin") router.push("/dashboard/admin");
      else router.push("/");
    } catch (error: unknown) {
      const message =
  typeof error === "object" &&
  error !== null &&
  "response" in error &&
  typeof (error as { response?: { data?: { message?: unknown } } }).response
    ?.data?.message === "string"
    ? (error as { response?: { data?: { message?: string } } }).response
        ?.data?.message ?? "Đăng nhập thất bại"
    : "Đăng nhập thất bại";

setApiError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCentered
      title="Đăng nhập"
      subtitle="Tiếp tục hành trình học tiếng Anh của bạn."
    >
      <AuthCard>
        <form className="space-y-1" onSubmit={onSubmit} noValidate>
          <AuthInput
            id="email"
            name="email"
            type="email"
            label="Email"
            placeholder="ban@email.com"
            value={form.email}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                email: e.target.value,
              }))
            }
            onBlur={() =>
              setTouched((prev) => ({
                ...prev,
                email: true,
              }))
            }
            error={touched.email ? errors.email : ""}
            autoComplete="email"
            required
          />

          <AuthInput
            id="password"
            name="password"
            type="password"
            label="Mật khẩu"
            placeholder="Nhập mật khẩu của bạn"
            value={form.password}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                password: e.target.value,
              }))
            }
            onBlur={() =>
              setTouched((prev) => ({
                ...prev,
                password: true,
              }))
            }
            error={touched.password ? errors.password : ""}
            autoComplete="current-password"
            required
          />

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.remember}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    remember: e.target.checked,
                  }))
                }
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-300"
              />
              Ghi nhớ đăng nhập
            </label>

            <Link
              href="/forgot-password"
              className="text-sm font-semibold text-[#2B6BF3] hover:text-[#1F5AE0]"
            >
              Quên mật khẩu?
            </Link>
          </div>

          <p className="min-h-5 pt-2 text-xs text-red-500">{apiError}</p>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 h-12 w-full rounded-xl bg-[#2B6BF3] px-4 text-sm font-semibold text-white transition hover:bg-[#1F5AE0] disabled:opacity-60"
          >
            {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>

        <SocialLogin />

        <p className="mt-6 text-center text-sm text-slate-600">
          Chưa có tài khoản?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#2B6BF3] hover:text-[#1F5AE0]"
          >
            Đăng ký ngay
          </Link>
        </p>
      </AuthCard>
    </AuthCentered>
  );
}