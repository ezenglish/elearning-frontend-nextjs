"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { addNotification } from "@/lib/notifications";
import { notify } from "@/lib/notify";
import { courseService } from "@/services/course.service";
import type { CourseLevel, CreateCourseRequest } from "@/types/course.type";

interface Category {
  category_id: string;
  category_name: string;
  slug: string;
  description?: string;
}

const LEVEL_OPTIONS: { value: CourseLevel; label: string }[] = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

const FIELD_KEYS = [
  "title",
  "slug",
  "category_id",
  "short_description",
  "description",
  "thumbnail_url",
  "trailer_url",
  "price",
  "original_price",
] as const;

type FieldKey = (typeof FIELD_KEYS)[number];

const baseInputClass =
  "mt-1 w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition";
const normalInputClass =
  "border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";
const invalidInputClass =
  "border-red-300 bg-red-50/40 focus:border-red-400 focus:ring-2 focus:ring-red-400/20";

function mapServerFieldErrors(raw: Record<string, string>) {
  const mapped: Partial<Record<FieldKey, string>> = {};
  for (const [key, message] of Object.entries(raw)) {
    if ((FIELD_KEYS as readonly string[]).includes(key)) {
      mapped[key as FieldKey] = message;
    }
  }
  return mapped;
}

export default function CourseCreateForm() {
  const router = useRouter();
  const [form, setForm] = useState<CreateCourseRequest>({
    title: "",
    slug: "",
    category_id: "",
    short_description: "",
    description: "",
    thumbnail_url: "",
    trailer_url: "",
    level: "beginner",
    language: "English",
    price: 0,
    original_price: 0,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [categoryLoadError, setCategoryLoadError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverErrors, setServerErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const loadCategories = async () => {
    setIsLoadingCategories(true);
    setCategoryLoadError("");
    try {
      const data = await courseService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
      setCategoryLoadError(
        getApiErrorMessage(error, "Không thể tải danh sách danh mục. Vui lòng thử lại.")
      );
    } finally {
      setIsLoadingCategories(false);
    }
  };

  // Load categories on mount
  useEffect(() => {
    loadCategories();
  }, []);

  // Auto-generate slug from title
  useEffect(() => {
    if (!slugManuallyEdited && form.title) {
      const generatedSlug = form.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
      setForm((prev) => ({ ...prev, slug: generatedSlug }));
    }
  }, [form.title, slugManuallyEdited]);

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!form.title.trim()) next.title = "Vui lòng nhập tiêu đề.";
    if (!form.slug.trim()) next.slug = "Vui lòng nhập slug.";
    if (!form.category_id.trim()) next.category_id = "Vui lòng chọn danh mục.";
    if (!form.short_description.trim())
      next.short_description = "Vui lòng nhập mô tả ngắn.";
    if (!form.description.trim()) next.description = "Vui lòng nhập mô tả.";
    if (form.price < 0) next.price = "Giá không hợp lệ.";
    if (form.original_price < 0) next.original_price = "Giá gốc không hợp lệ.";
    if (form.original_price > 0 && form.price > form.original_price) {
      next.price = "Giá bán không được lớn hơn giá gốc.";
    }
    return next;
  }, [form]);

  const updateField = <K extends keyof CreateCourseRequest>(
    key: K,
    value: CreateCourseRequest[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if ((FIELD_KEYS as readonly string[]).includes(key as string)) {
      setServerErrors((prev) => {
        const field = key as FieldKey;
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const fieldError = (field: FieldKey) =>
    serverErrors[field] || (touched[field] ? errors[field] ?? "" : "");

  const fieldClass = (field: FieldKey) =>
    `${baseInputClass} ${fieldError(field) ? invalidInputClass : normalInputClass}`;

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      title: true,
      slug: true,
      category_id: true,
      short_description: true,
      description: true,
      price: true,
      original_price: true,
    });

    if (Object.keys(errors).length > 0) return;

    setServerErrors({});
    setIsSubmitting(true);

    try {
      const course = await courseService.create(form);
      notify.success(`Đã tạo khóa học "${course.title}" thành công.`);
      addNotification({
        category: "course_status",
        title: "Khóa học mới được tạo",
        message: `Khóa học "${course.title}" đã được tạo và đang chờ xuất bản.`,
        href: `/dashboard/teacher/courses/${course.id}`,
      });
      setTimeout(() => router.push("/dashboard/teacher"), 1500);
    } catch (error: unknown) {
      const mapped = mapServerFieldErrors(getApiFieldErrors(error));
      if (Object.keys(mapped).length > 0) {
        setServerErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(error, "Tạo khóa học thất bại. Vui lòng thử lại.")
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderError = (field: FieldKey) => {
    const message = fieldError(field);
    return message ? <p className="mt-1 text-xs text-red-600">{message}</p> : null;
  };

  return (
    <form className="space-y-6" onSubmit={onSubmit} noValidate>
      <div className="soft-card rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Thông tin cơ bản</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="title" className="block text-sm font-medium text-slate-700">
              Tiêu đề
            </label>
            <input
              id="title"
              className={fieldClass("title")}
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
              aria-invalid={Boolean(fieldError("title")) || undefined}
              placeholder="IELTS Writing Master3"
            />
            {renderError("title")}
          </div>

          <div>
            <label htmlFor="slug" className="block text-sm font-medium text-slate-700">
              Slug
              <span className="ml-2 text-xs text-slate-500">(Tự động tạo từ tiêu đề)</span>
            </label>
            <input
              id="slug"
              className={fieldClass("slug")}
              value={form.slug}
              onChange={(e) => {
                updateField("slug", e.target.value);
                setSlugManuallyEdited(true);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, slug: true }))}
              aria-invalid={Boolean(fieldError("slug")) || undefined}
              placeholder="ielts-writing-master"
            />
            {renderError("slug")}
          </div>

          <div>
            <label htmlFor="category_id" className="block text-sm font-medium text-slate-700">
              Danh mục
            </label>
            <select
              id="category_id"
              className={fieldClass("category_id")}
              value={form.category_id}
              onChange={(e) => updateField("category_id", e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, category_id: true }))}
              aria-invalid={Boolean(fieldError("category_id")) || undefined}
              disabled={isLoadingCategories}
            >
              <option value="">Chọn danh mục...</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.category_name}
                </option>
              ))}
            </select>
            {categoryLoadError ? (
              <div
                role="alert"
                className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                <span>{categoryLoadError}</span>
                <button
                  type="button"
                  onClick={loadCategories}
                  className="rounded-lg border border-red-200 bg-white px-2.5 py-1 font-semibold text-red-700 transition hover:bg-red-100"
                >
                  Thử lại
                </button>
              </div>
            ) : null}
            {renderError("category_id")}
          </div>

          <div>
            <label htmlFor="level" className="block text-sm font-medium text-slate-700">
              Trình độ
            </label>
            <select
              id="level"
              className={`${baseInputClass} ${normalInputClass}`}
              value={form.level}
              onChange={(e) => updateField("level", e.target.value as CourseLevel)}
            >
              {LEVEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="language" className="block text-sm font-medium text-slate-700">
              Ngôn ngữ
            </label>
            <input
              id="language"
              className={`${baseInputClass} ${normalInputClass}`}
              value={form.language}
              onChange={(e) => updateField("language", e.target.value)}
              placeholder="English"
            />
          </div>
        </div>
      </div>

      <div className="soft-card rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Mô tả &amp; media</h2>
        <div className="mt-5 grid gap-5">
          <div>
            <label
              htmlFor="short_description"
              className="block text-sm font-medium text-slate-700"
            >
              Mô tả ngắn
            </label>
            <input
              id="short_description"
              className={fieldClass("short_description")}
              value={form.short_description}
              onChange={(e) => updateField("short_description", e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, short_description: true }))}
              aria-invalid={Boolean(fieldError("short_description")) || undefined}
              placeholder="Improve IELTS Writing Task 1 and Task 2 effectively."
            />
            {renderError("short_description")}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700">
              Mô tả chi tiết
            </label>
            <textarea
              id="description"
              rows={4}
              className={fieldClass("description")}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, description: true }))}
              aria-invalid={Boolean(fieldError("description")) || undefined}
              placeholder="This course helps students master IELTS Writing..."
            />
            {renderError("description")}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="thumbnail_url"
                className="block text-sm font-medium text-slate-700"
              >
                Thumbnail URL
              </label>
              <input
                id="thumbnail_url"
                type="url"
                className={fieldClass("thumbnail_url")}
                value={form.thumbnail_url}
                onChange={(e) => updateField("thumbnail_url", e.target.value)}
                aria-invalid={Boolean(fieldError("thumbnail_url")) || undefined}
                placeholder="https://example.com/images/ielts-writing.jpg"
              />
              {renderError("thumbnail_url")}
            </div>

            <div>
              <label
                htmlFor="trailer_url"
                className="block text-sm font-medium text-slate-700"
              >
                Trailer URL
              </label>
              <input
                id="trailer_url"
                type="url"
                className={fieldClass("trailer_url")}
                value={form.trailer_url}
                onChange={(e) => updateField("trailer_url", e.target.value)}
                aria-invalid={Boolean(fieldError("trailer_url")) || undefined}
                placeholder="https://example.com/videos/ielts-writing-trailer.mp4"
              />
              {renderError("trailer_url")}
            </div>
          </div>
        </div>
      </div>

      <div className="soft-card rounded-2xl border border-slate-200 p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Giá</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-slate-700">
              Giá bán (VND)
            </label>
            <input
              id="price"
              type="number"
              min={0}
              className={fieldClass("price")}
              value={form.price || ""}
              onChange={(e) => updateField("price", Number(e.target.value) || 0)}
              onBlur={() => setTouched((prev) => ({ ...prev, price: true }))}
              aria-invalid={Boolean(fieldError("price")) || undefined}
              placeholder="199000"
            />
            {renderError("price")}
          </div>

          <div>
            <label
              htmlFor="original_price"
              className="block text-sm font-medium text-slate-700"
            >
              Giá gốc (VND)
            </label>
            <input
              id="original_price"
              type="number"
              min={0}
              className={fieldClass("original_price")}
              value={form.original_price || ""}
              onChange={(e) =>
                updateField("original_price", Number(e.target.value) || 0)
              }
              onBlur={() => setTouched((prev) => ({ ...prev, original_price: true }))}
              aria-invalid={Boolean(fieldError("original_price")) || undefined}
              placeholder="399000"
            />
            {renderError("original_price")}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Đang tạo..." : "Tạo khóa học"}
        </button>
        <Link
          href="/dashboard/teacher"
          className="rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
        >
          Hủy
        </Link>
      </div>
    </form>
  );
}
