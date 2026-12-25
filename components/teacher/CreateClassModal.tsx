"use client";

import { useState, useEffect, useMemo } from "react";
import { classService } from "@/services/class";
import { useAuthSnapshot } from "@/lib/useAuthSnapshot";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import axios from "axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface CreateClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type Field = "name" | "courseId" | "maxStudents";
type FieldErrors = Partial<Record<Field, string>>;

function validate(name: string, courseId: string, maxStudents: number): FieldErrors {
  const errors: FieldErrors = {};
  if (!name.trim()) errors.name = "Vui lòng nhập tên lớp.";
  if (!courseId) errors.courseId = "Vui lòng chọn khóa học.";
  if (!Number.isFinite(maxStudents) || maxStudents <= 0) {
    errors.maxStudents = "Số học viên tối đa phải lớn hơn 0.";
  }
  return errors;
}

function mapServerFieldErrors(raw: Record<string, string>): FieldErrors {
  const mapped: FieldErrors = {};
  for (const [key, message] of Object.entries(raw)) {
    const field = (
      key === "class_name" || key === "className"
        ? "name"
        : key === "course_id" || key === "courseId"
          ? "courseId"
          : key === "max_students" || key === "maxStudents"
            ? "maxStudents"
            : key
    ) as Field;
    if (field === "name" || field === "courseId" || field === "maxStudents") {
      mapped[field] = message;
    }
  }
  return mapped;
}

export default function CreateClassModal({ isOpen, onClose, onSuccess }: CreateClassModalProps) {
  useAuthSnapshot();
  const [name, setName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [classType, setClassType] = useState("GROUP");
  const [maxStudents, setMaxStudents] = useState<number>(20);

  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [serverErrors, setServerErrors] = useState<FieldErrors>({});

  const [courses, setCourses] = useState<any[]>([]);
  const [coursesLoading, setCoursesLoading] = useState(false);
  const [coursesError, setCoursesError] = useState("");

  const fetchCourses = async () => {
    setCoursesLoading(true);
    setCoursesError("");
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
      const token = localStorage.getItem("access_token");
      const res = await axios.get(`${API_BASE_URL}/teachers/me/courses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(res.data);
      if (res.data.length > 0) {
        setCourseId(res.data[0].course_id);
      }
    } catch (err) {
      console.error("Failed to fetch courses", err);
      setCoursesError(
        getApiErrorMessage(err, "Không thể tải danh sách khóa học. Vui lòng thử lại.")
      );
    } finally {
      setCoursesLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchCourses();
    }
  }, [isOpen]);

  const errors = useMemo(
    () => validate(name, courseId, maxStudents),
    [name, courseId, maxStudents]
  );

  if (!isOpen) return null;

  const fieldError = (field: Field) =>
    serverErrors[field] || (touched[field] ? errors[field] ?? "" : "");

  const updateField = (field: Field, value: string | number) => {
    if (field === "name") setName(value as string);
    if (field === "courseId") setCourseId(value as string);
    if (field === "maxStudents") setMaxStudents(Number(value) || 0);
    setServerErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const generateClassCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    return Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, courseId: true, maxStudents: true });
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    setServerErrors({});

    try {
      const generatedCode = generateClassCode();
      await classService.createClass({
        className: name.trim(),
        courseId: courseId,
        classCode: generatedCode,
        classType: classType,
        maxStudents: maxStudents,
      });
      notify.success("Tạo lớp học thành công.");
      setName("");
      setClassType("GROUP");
      setMaxStudents(20);
      setTouched({});
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const mapped = mapServerFieldErrors(getApiFieldErrors(err));
      if (Object.keys(mapped).length > 0) {
        setServerErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(err, "Không thể tạo lớp học. Vui lòng thử lại.")
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const invalidClass = "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Tạo lớp học mới</h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-9 w-9 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </Button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4 space-y-4">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Tên lớp học <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                id="name"
                value={name}
                onChange={(e) => updateField("name", e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                placeholder="VD: TOEIC 0-550 K12"
                className={`rounded-xl ${fieldError("name") ? invalidClass : ""}`}
                aria-invalid={Boolean(fieldError("name")) || undefined}
                disabled={loading}
              />
              {fieldError("name") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("name")}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="courseId" className="mb-1.5 block text-sm font-medium text-slate-700">
                Khóa học <span className="text-red-500">*</span>
              </label>
              {coursesError ? (
                <div
                  role="alert"
                  className="mb-2 flex flex-col items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span>{coursesError}</span>
                  <button
                    type="button"
                    onClick={fetchCourses}
                    disabled={coursesLoading}
                    className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1 font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                  >
                    Thử lại
                  </button>
                </div>
              ) : null}
              <select
                id="courseId"
                value={courseId}
                onChange={(e) => updateField("courseId", e.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, courseId: true }))}
                aria-invalid={Boolean(fieldError("courseId")) || undefined}
                className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 bg-white ${
                  fieldError("courseId")
                    ? invalidClass
                    : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
                }`}
                disabled={loading || coursesLoading || courses.length === 0}
              >
                {coursesLoading && <option value="">Đang tải danh sách khóa học...</option>}
                {!coursesLoading && courses.length === 0 && (
                  <option value="">Chưa có khóa học khả dụng</option>
                )}
                {courses.map((c) => (
                  <option key={c.course_id} value={c.course_id}>{c.title}</option>
                ))}
              </select>
              {fieldError("courseId") ? (
                <p className="mt-1 text-xs text-red-600">{fieldError("courseId")}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="classType" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Loại lớp học <span className="text-red-500">*</span>
                </label>
                <select
                  id="classType"
                  value={classType}
                  onChange={(e) => setClassType(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 bg-white"
                  disabled={loading}
                >
                  <option value="ONE_ON_ONE">1-1 (One on One)</option>
                  <option value="GROUP">Nhóm (Group)</option>
                </select>
              </div>

              <div>
                <label htmlFor="maxStudents" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Số lượng HV tối đa <span className="text-red-500">*</span>
                </label>
                <Input
                  type="number"
                  id="maxStudents"
                  value={maxStudents}
                  onChange={(e) => updateField("maxStudents", e.target.value)}
                  onBlur={() => setTouched((prev) => ({ ...prev, maxStudents: true }))}
                  min="1"
                  aria-invalid={Boolean(fieldError("maxStudents")) || undefined}
                  className={`rounded-xl ${fieldError("maxStudents") ? invalidClass : ""}`}
                  disabled={loading}
                />
                {fieldError("maxStudents") ? (
                  <p className="mt-1 text-xs text-red-600">{fieldError("maxStudents")}</p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-xl border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
              disabled={loading}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? "Đang tạo..." : "Tạo lớp học"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
