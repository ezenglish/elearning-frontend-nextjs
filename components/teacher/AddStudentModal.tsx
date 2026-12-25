"use client";

import { useState } from "react";
import { classService } from "@/services/class";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  classId: string;
  onSuccess: () => void;
}

export default function AddStudentModal({ isOpen, onClose, classId, onSuccess }: AddStudentModalProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState("");

  if (!isOpen) return null;

  const clientError = !email.trim()
    ? "Vui lòng nhập email học viên."
    : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ? "Email không đúng định dạng."
      : "";
  const error = serverError || (touched ? clientError : "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (clientError) return;

    setLoading(true);
    setServerError("");

    try {
      await classService.addStudentByEmail(classId, { email: email.trim() });
      notify.success("Đã thêm học viên vào lớp.");
      setEmail("");
      setTouched(false);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const mapped = getApiFieldErrors(err);
      if (mapped.email) {
        setServerError(mapped.email);
      } else if (mapped.email_address) {
        setServerError(mapped.email_address);
      } else {
        notify.error(
          getApiErrorMessage(err, "Không thể thêm học viên. Vui lòng thử lại.")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Thêm học viên</h2>
          <button
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email học viên <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setServerError("");
              }}
              onBlur={() => setTouched(true)}
              placeholder="nhapemail@example.com"
              aria-invalid={Boolean(error) || undefined}
              className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 ${
                error
                  ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20"
                  : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
              }`}
              disabled={loading}
            />
            {error && <p className="mt-1.5 text-sm text-red-500">{error}</p>}
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Đang thêm..." : "Thêm học viên"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
