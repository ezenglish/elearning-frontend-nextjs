"use client";

import { useEffect, useMemo, useState } from "react";
import { sessionService } from "@/src/services/session.service";
import type { CreateCourseSessionRequest } from "@/src/types/session.type";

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
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

const emptyForm = (courseId: string): CreateCourseSessionRequest => ({
  courseId,
  title: "",
  description: "",
  sessionDate: "",
  startTime: "",
  endTime: "",
  meetingUrl: "",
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
    if (!form.sessionDate.trim()) next.sessionDate = "Vui lòng chọn ngày học.";
    if (!form.startTime.trim()) next.startTime = "Vui lòng nhập giờ bắt đầu.";
    if (!form.endTime.trim()) next.endTime = "Vui lòng nhập giờ kết thúc.";
    else if (form.startTime && form.endTime && form.endTime <= form.startTime) {
      next.endTime = "Giờ kết thúc phải sau giờ bắt đầu.";
    }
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
      sessionDate: true,
      startTime: true,
      endTime: true,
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
              <input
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
              <label htmlFor="session-date" className="block text-sm font-medium text-slate-700">
                Ngày học
              </label>
              <input
                id="session-date"
                type="date"
                className={inputClass}
                value={form.sessionDate}
                onChange={(e) => updateField("sessionDate", e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, sessionDate: true }))}
              />
              {touched.sessionDate && errors.sessionDate ? (
                <p className="mt-1 text-xs text-red-600">{errors.sessionDate}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="meeting-url" className="block text-sm font-medium text-slate-700">
                Link họp
              </label>
              <input
                id="meeting-url"
                type="url"
                className={inputClass}
                value={form.meetingUrl}
                onChange={(e) => updateField("meetingUrl", e.target.value)}
                placeholder="https://meet.google.com/abc"
              />
            </div>

            <div>
              <label htmlFor="start-time" className="block text-sm font-medium text-slate-700">
                Giờ bắt đầu
              </label>
              <input
                id="start-time"
                type="time"
                className={inputClass}
                value={form.startTime}
                onChange={(e) => updateField("startTime", e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, startTime: true }))}
              />
              {touched.startTime && errors.startTime ? (
                <p className="mt-1 text-xs text-red-600">{errors.startTime}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="end-time" className="block text-sm font-medium text-slate-700">
                Giờ kết thúc
              </label>
              <input
                id="end-time"
                type="time"
                className={inputClass}
                value={form.endTime}
                onChange={(e) => updateField("endTime", e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, endTime: true }))}
              />
              {touched.endTime && errors.endTime ? (
                <p className="mt-1 text-xs text-red-600">{errors.endTime}</p>
              ) : null}
            </div>
          </div>

          {apiError ? (
            <p className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {apiError}
            </p>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Đang tạo..." : "Tạo buổi học"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
            >
              Hủy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
