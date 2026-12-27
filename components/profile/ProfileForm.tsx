"use client";

import { useEffect, useState } from "react";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ErrorState from "@/components/dashboard/ErrorState";
import { storage } from "@/lib/storage";
import { notify } from "@/lib/notify";
import { getApiErrorMessage } from "@/lib/api-error";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { authService } from "@/services/auth.service";
import type { Profile } from "@/types/auth.type";

type FormState = {
  fullName: string;
  phone: string;
  country: string;
  bio: string;
};

const EMPTY_FORM: FormState = { fullName: "", phone: "", country: "", bio: "" };

function toForm(profile: Profile): FormState {
  return {
    fullName: profile.full_name ?? "",
    phone: profile.phone ?? "",
    country: profile.country ?? "",
    bio: profile.bio ?? "",
  };
}

function validateProfile(form: FormState): Partial<Record<keyof FormState, string>> {
  const next: Partial<Record<keyof FormState, string>> = {};
  if (!form.fullName.trim()) next.fullName = "Vui lòng nhập họ và tên.";
  else if (form.fullName.trim().length < 2)
    next.fullName = "Họ và tên cần ít nhất 2 ký tự.";

  if (form.phone.trim() && !/^[0-9+\s().-]{8,15}$/.test(form.phone.trim())) {
    next.phone = "Số điện thoại chưa đúng định dạng.";
  }
  return next;
}

export default function ProfileForm({ email }: { email: string }) {
  const confirm = useConfirm();
  const [saved, setSaved] = useState<FormState>(EMPTY_FORM);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [status, setStatus] = useState<"loading" | "error" | "ready">("loading");
  const [reloadKey, setReloadKey] = useState(0);
  const [touched, setTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    authService
      .profile()
      .then((profile) => {
        if (cancelled) return;
        setSaved(toForm(profile));
        setForm(toForm(profile));
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const errors = validateProfile(form);
  const fieldError = (key: keyof FormState) => (touched ? errors[key] ?? "" : "");
  const isDirty = JSON.stringify(form) !== JSON.stringify(saved);

  const update = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onCancel = async () => {
    if (!isDirty) return;
    const confirmed = await confirm({
      title: "Hủy thay đổi hồ sơ?",
      description: "Các thông tin bạn vừa chỉnh sửa nhưng chưa lưu sẽ bị mất.",
      confirmLabel: "Hủy thay đổi",
      cancelLabel: "Tiếp tục chỉnh sửa",
      variant: "warning",
    });
    if (!confirmed) return;
    setForm(saved);
    setTouched(false);
  };

  const onSave = async () => {
    setTouched(true);
    if (Object.keys(errors).length > 0) return;

    setIsSaving(true);
    try {
      const profile = await authService.updateProfile({
        full_name: form.fullName,
        phone: form.phone,
        country: form.country,
        bio: form.bio,
      });
      setSaved(toForm(profile));
      setForm(toForm(profile));
      storage.setUser({ ...storage.getUser(), full_name: profile.full_name });
      notify.success("Cập nhật hồ sơ thành công.");
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể lưu thông tin. Vui lòng thử lại.")
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="soft-card p-6">
      <h2 className="text-lg font-bold text-slate-900">Cập nhật hồ sơ</h2>

      {status === "loading" ? (
        <div className="mt-6 h-64 animate-pulse rounded-xl bg-slate-200" />
      ) : status === "error" ? (
        <div className="mt-6">
          <ErrorState
            message="Không thể tải hồ sơ. Vui lòng thử lại."
            onRetry={() => {
              setStatus("loading");
              setReloadKey((key) => key + 1);
            }}
          />
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field label="Họ và tên" error={fieldError("fullName")}>
              <Input
                value={form.fullName}
                onChange={(event) => update("fullName", event.target.value)}
                aria-invalid={Boolean(fieldError("fullName")) || undefined}
              />
            </Field>
            <Field label="Số điện thoại" error={fieldError("phone")}>
              <Input
                type="tel"
                value={form.phone}
                onChange={(event) => update("phone", event.target.value)}
                aria-invalid={Boolean(fieldError("phone")) || undefined}
                placeholder="Nhập số điện thoại"
              />
            </Field>
            <Field label="Email">
              <Input value={email} readOnly className="bg-slate-100 text-slate-600" />
            </Field>
            <Field label="Quốc gia">
              <Input value={form.country} onChange={(event) => update("country", event.target.value)} />
            </Field>
            <Field label="Giới thiệu bản thân" className="sm:col-span-2">
              <Textarea
                value={form.bio}
                onChange={(event) => update("bio", event.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="Mục tiêu hoặc thói quen học tập của bạn"
              />
            </Field>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onSave}
              disabled={isSaving || !isDirty}
              className="ui-btn ui-btn-primary"
            >
              {isSaving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="ui-btn ui-btn-outline"
            >
              Hủy bỏ
            </button>
          </div>
        </>
      )}
    </section>
  );
}
