"use client";

import { useEffect, useMemo, useState } from "react";
import { sessionService } from "@/services/session.service";
import type { CreateCourseSessionRequest } from "@/types/session.type";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";


type SessionCreateFormProps = {
  courseId: string;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

function getApiErrorMessage(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message === "string"
  ) {
    return (
      (error as { response?: { data?: { message?: string } } }).response
        ?.data?.message ?? "Tạo buổi học thất bại"
    );
  }
  return "Tạo buổi học thất bại";
}

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900";

const emptyForm = (courseId: string): CreateCourseSessionRequest => ({
  courseId,
  title: "",
  description: "",
  order_index: 0,
});

export default function SessionCreateForm({
  courseId,
  open,
  onClose,
  onSuccess,
}: SessionCreateFormProps) {
  const [form, setForm] = useState<CreateCourseSessionRequest>(() => emptyForm(courseId));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    setForm(emptyForm(courseId));
    setApiError("");
    setTouched({});
  }, [open, courseId]);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  const errors = useMemo(() => {
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = "Vui lòng nhập tiêu đề buổi học.";
    if (!form.description.trim()) next.description = "Vui lòng nhập mô tả.";
    if (form.order_index < 0) next.order_index = "Thứ tự không hợp lệ.";
    return next;
  }, [form]);

  const updateField = <K extends keyof CreateCourseSessionRequest>(
    key: K,
    value: CreateCourseSessionRequest[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      title: true,
      description: true,
      order_index: true,
    });

    if (Object.keys(errors).length > 0) return;

    setApiError("");
    setIsSubmitting(true);

    try {
      await sessionService.create(form);
      onSuccess();
      onClose();
    } catch (error: unknown) {
      setApiError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div className="relative z-10 w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
          <h2 className="text-lg font-bold text-slate-900">Thêm buổi học</h2>
          <p className="mt-1 text-sm text-slate-600">
            Điền thông tin buổi học mới cho khóa học này.
          </p>
        </div>

        <form className="max-h-[calc(100vh-8rem)] overflow-y-auto px-5 py-5 sm:px-6" onSubmit={onSubmit} noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="session-title" className="block text-sm font-medium text-slate-700">
                Tiêu đề buổi học
              </label>
              <Input
                id="session-title"
                className={inputClass}
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
                placeholder="Buổi 1 TOEIC Vocabulary"
              />
              {touched.title && errors.title ? (
                <p className="mt-1 text-xs text-red-600">{errors.title}</p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="session-description"
                className="block text-sm font-medium text-slate-700"
              >
                Mô tả / nội dung
              </label>
              <textarea
                id="session-description"
                rows={3}
                className={inputClass}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, description: true }))}
                placeholder="100 từ vựng chủ đề Office"
              />
              {touched.description && errors.description ? (
                <p className="mt-1 text-xs text-red-600">{errors.description}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="order-index" className="block text-sm font-medium text-slate-700">
                Thứ tự
              </label>
              <Input
                id="order-index"
                type="number"
                min={0}
                className={inputClass}
                value={form.order_index}
                onChange={(e) => updateField("order_index", Number(e.target.value) || 0)}
                onBlur={() => setTouched((prev) => ({ ...prev, order_index: true }))}
              />
              {touched.order_index && errors.order_index ? (
                <p className="mt-1 text-xs text-red-600">{errors.order_index}</p>
              ) : null}
            </div>
          </div>

          {apiError ? (
            <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {apiError}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Đang tạo..." : "Tạo buổi học"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
            >
              Hủy
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
