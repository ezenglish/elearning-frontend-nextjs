"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AuthInput from "@/components/auth/AuthInput";
import AuthCentered from "@/components/auth/AuthCentered";
import { authService } from "@/services/auth.service"; 
import FormError from "@/components/auth/FormError";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { afterLoginUrl } from "@/lib/login-redirect";
import { storage } from "@/lib/storage";
import { useHydrated } from "@/hooks/useHydrated";
import { CONTACT_URL } from "@/constants/contact";

type LoginForm = {
  email: string;
  password: string;
  remember: boolean;
};

export default function LoginPage() {
  const router = useRouter();
  const hydrated = useHydrated();

  // Already signed in, e.g. a bookmarked login page.
  useEffect(() => {
    if (storage.getToken()) router.replace(afterLoginUrl());
  }, [router]);

  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
    remember: false,
  });

  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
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
    setFormError("");

    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    try {
      const data = await authService.login({
        email: form.email,
        password: form.password,
        remember: form.remember,
      });

      storage.setToken(data.access_token);
      storage.setUser(data.user);
      notify.success("Đăng nhập thành công.");

      router.replace(afterLoginUrl());
    } catch (error: unknown) {
      setFormError(getApiErrorMessage(error, "Đăng nhập thất bại. Kiểm tra lại email và mật khẩu."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthCentered
      title="Đăng nhập"
      subtitle="Tiếp tục hành trình học tiếng Anh của bạn."
      footer={
        <>
          Chưa có tài khoản?{" "}
          <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-primary-hover hover:underline">
            Liên hệ trung tâm
          </a>
        </>
      }
    >
        <form method="post" className="space-y-5" onSubmit={onSubmit} noValidate>
          <FormError message={formError} />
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

          <div className="flex flex-wrap items-center justify-between gap-3">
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
                className="h-5 w-5 accent-primary"
              />
              Ghi nhớ đăng nhập
            </label>

            <Link
              href="/forgot-password"
              className="text-sm font-semibold text-primary-hover hover:underline"
            >
              Quên mật khẩu?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !hydrated}
            className="ui-btn ui-btn-primary w-full"
          >
            {isSubmitting ? "Đang đăng nhập..." : "Đăng nhập"}
          </button>
        </form>
    </AuthCentered>
  );
}
