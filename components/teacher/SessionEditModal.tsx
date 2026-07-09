"use client";

import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage } from "@/src/lib/api-error";
import { sessionService } from "@/src/services/session.service";
import type { CourseSession } from "@/src/types/session.type";

type SessionEditModalProps = {
  session: CourseSession | null;
  open: boolean;
  onClose: () => void;
  onSuccess: (updated: CourseSession) => void;
};

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

type FormState = {
  title: string;
  description: string;
  meetingUrl: string;
};

export default function SessionEditModal({
  session,
  open,
  onClose,
  onSuccess,
}: SessionEditModalProps) {
  const [form, setForm] = useState<FormState>({ title: "", description: "", meetingUrl: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Sync form when the session changes or modal opens
  useEffect(() => {
    if (open && session) {
      setForm({
        title: session.title,
        description: session.content ?? "",
        meetingUrl: session.meeting_url ?? "",
      });
      setApiError("");
      setTouched({});
    }
  }, [open, session]);

  // Escape key to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const errors = useMemo(() => {
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = "Vui lòng nhập tiêu đề buổi học.";
    if (
      form.meetingUrl.trim() &&
      !form.meetingUrl.trim().startsWith("http")
    ) {
      next.meetingUrl = "Link họp phải bắt đầu bằng http:// hoặc https://";
    }
    return next;
  }, [form]);

  const updateField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ title: true, meetingUrl: true });
    if (Object.keys(errors).length > 0 || !session) return;

    setIsSubmitting(true);
    setApiError("");

    try {
      const updated = await sessionService.update(session.id, {
        title: form.title.trim(),
        description: form.description.trim() || undefined,
        meetingUrl: form.meetingUrl.trim() || undefined,
      });
      onSuccess(updated);
      onClose();
    } catch (err) {
      setApiError(getApiErrorMessage(err, "Không thể cập nhật buổi học."));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!open || !session) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Chỉnh sửa buổi học</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Cập nhật thông tin cơ bản của buổi học.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700"
            aria-label="Đóng"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="max-h-[calc(100vh-10rem)] overflow-y-auto px-5 py-5 sm:px-6"
        >
          <div className="space-y-4">
            {/* Title */}
            <div>
              <label htmlFor="edit-session-title" className="block text-sm font-medium text-slate-700">
                Tiêu đề buổi học <span className="text-red-500">*</span>
              </label>
              <input
                id="edit-session-title"
                type="text"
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

            {/* Description */}
            <div>
              <label htmlFor="edit-session-desc" className="block text-sm font-medium text-slate-700">
                Mô tả / nội dung
              </label>
              <textarea
                id="edit-session-desc"
                rows={3}
                className={inputClass}
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="100 từ vựng chủ đề Office"
              />
            </div>

            {/* Meeting URL */}
            <div>
              <label htmlFor="edit-meeting-url" className="block text-sm font-medium text-slate-700">
                Link họp
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2">
                  <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                      d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </span>
                <input
                  id="edit-meeting-url"
                  type="url"
                  className={`${inputClass} pl-9`}
                  value={form.meetingUrl}
                  onChange={(e) => updateField("meetingUrl", e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, meetingUrl: true }))}
                  placeholder="https://meet.google.com/abc-defg-hij"
                />
              </div>
              {touched.meetingUrl && errors.meetingUrl ? (
                <p className="mt-1 text-xs text-red-600">{errors.meetingUrl}</p>
              ) : null}
            </div>
          </div>

          {/* API error */}
          {apiError ? (
            <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {apiError}
            </p>
          ) : null}

          {/* Footer actions */}
          <div className="mt-6 flex flex-wrap-reverse items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 disabled:opacity-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-blue-600 px-6 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Đang lưu...
                </span>
              ) : (
                "Lưu thay đổi"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
