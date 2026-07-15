"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { courseService } from "@/src/services/course.service";
import type { CourseLevel, CreateCourseRequest } from "@/src/types/course.type";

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
        ?.data?.message ?? "Tạo khóa học thất bại"
    );
  }
  return "Tạo khóa học thất bại";
}

const inputClass =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export default function CourseCreateForm() {
  console.log("CourseCreateForm rendered");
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  // Load categories on mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await courseService.getCategories();
        setCategories(data);
      } catch (error) {
        console.error("Failed to load categories:", error);
      } finally {
        setIsLoadingCategories(false);
      }
    };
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
    const next: Record<string, string> = {};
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
  };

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

    setApiError("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const course = await courseService.create(form);
      setSuccessMessage(`Đã tạo khóa học "${course.title}" thành công.`);
      setTimeout(() => router.push("/dashboard/teacher"), 1500);
    } catch (error: unknown) {
      setApiError(getApiErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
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
              className={inputClass}
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, title: true }))}
              placeholder="IELTS Writing Master3"
            />
            {touched.title && errors.title ? (
              <p className="mt-1 text-xs text-red-600">{errors.title}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="slug" className="block text-sm font-medium text-slate-700">
              Slug
              <span className="ml-2 text-xs text-slate-500">(Tự động tạo từ tiêu đề)</span>
            </label>
            <input
              id="slug"
              className={inputClass}
              value={form.slug}
              onChange={(e) => {
                updateField("slug", e.target.value);
                setSlugManuallyEdited(true);
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, slug: true }))}
              placeholder="ielts-writing-master"
            />
            {touched.slug && errors.slug ? (
              <p className="mt-1 text-xs text-red-600">{errors.slug}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="category_id" className="block text-sm font-medium text-slate-700">
              Danh mục
            </label>
            <select
              id="category_id"
              className={inputClass}
              value={form.category_id}
              onChange={(e) => updateField("category_id", e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, category_id: true }))}
              disabled={isLoadingCategories}
            >
              <option value="">Chọn danh mục...</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.category_name}
                </option>
              ))}
            </select>
            {touched.category_id && errors.category_id ? (
              <p className="mt-1 text-xs text-red-600">{errors.category_id}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="level" className="block text-sm font-medium text-slate-700">
              Trình độ
            </label>
            <select
              id="level"
              className={inputClass}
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
              className={inputClass}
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
              className={inputClass}
              value={form.short_description}
              onChange={(e) => updateField("short_description", e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, short_description: true }))}
              placeholder="Improve IELTS Writing Task 1 and Task 2 effectively."
            />
            {touched.short_description && errors.short_description ? (
              <p className="mt-1 text-xs text-red-600">{errors.short_description}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700">
              Mô tả chi tiết
            </label>
            <textarea
              id="description"
              rows={4}
              className={inputClass}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              onBlur={() => setTouched((prev) => ({ ...prev, description: true }))}
              placeholder="This course helps students master IELTS Writing..."
            />
            {touched.description && errors.description ? (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            ) : null}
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
                className={inputClass}
                value={form.thumbnail_url}
                onChange={(e) => updateField("thumbnail_url", e.target.value)}
                placeholder="https://example.com/images/ielts-writing.jpg"
              />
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
                className={inputClass}
                value={form.trailer_url}
                onChange={(e) => updateField("trailer_url", e.target.value)}
                placeholder="https://example.com/videos/ielts-writing-trailer.mp4"
              />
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
              className={inputClass}
              value={form.price || ""}
              onChange={(e) => updateField("price", Number(e.target.value) || 0)}
              onBlur={() => setTouched((prev) => ({ ...prev, price: true }))}
              placeholder="199000"
            />
            {touched.price && errors.price ? (
              <p className="mt-1 text-xs text-red-600">{errors.price}</p>
            ) : null}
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
              className={inputClass}
              value={form.original_price || ""}
              onChange={(e) =>
                updateField("original_price", Number(e.target.value) || 0)
              }
              onBlur={() => setTouched((prev) => ({ ...prev, original_price: true }))}
              placeholder="399000"
            />
            {touched.original_price && errors.original_price ? (
              <p className="mt-1 text-xs text-red-600">{errors.original_price}</p>
            ) : null}
          </div>
        </div>
      </div>

      {apiError ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {apiError}
        </p>
      ) : null}

      {successMessage ? (
        <p className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </p>
      ) : null}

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
