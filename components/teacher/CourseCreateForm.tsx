"use client";

import ErrorState from "@/components/dashboard/ErrorState";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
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
  { value: "beginner", label: "Cơ bản" },
  { value: "intermediate", label: "Trung cấp" },
  { value: "advanced", label: "Nâng cao" },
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
        .replace(/đ/g, "d")
        .normalize("NFD")
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
      setForm((prev) => ({ ...prev, slug: generatedSlug }));
    }
  }, [form.title, slugManuallyEdited]);

  const errors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!form.title.trim()) next.title = "Vui lòng nhập tên khóa học.";
    if (!form.slug.trim()) next.slug = "Vui lòng nhập đường dẫn.";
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

  /** Value, change and error state of a text field. */
  const bind = (field: Exclude<FieldKey, "price" | "original_price">) => ({
    id: field,
    value: form[field],
    "aria-invalid": Boolean(fieldError(field)) || undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      updateField(field, event.target.value),
    onBlur: () => setTouched((prev) => ({ ...prev, [field]: true })),
  });
  const bindPrice = (field: "price" | "original_price") => ({
    id: field,
    type: "number",
    min: 0,
    value: form[field] || "",
    "aria-invalid": Boolean(fieldError(field)) || undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => updateField(field, Number(event.target.value) || 0),
    onBlur: () => setTouched((prev) => ({ ...prev, [field]: true })),
  });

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
      router.push("/dashboard/teacher/courses");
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

  const card = "soft-card space-y-5 p-6";
  const heading = "text-lg font-bold text-slate-900";

  return (
    <form className="max-w-[820px] space-y-6" onSubmit={onSubmit} noValidate>
      <section className={card}>
        <h2 className={heading}>Thông tin cơ bản</h2>
        <Field label="Tên khóa học" required error={fieldError("title")}>
          <Input {...bind("title")} placeholder="Ví dụ: TOEIC 750+" />
        </Field>
        <Field label="Đường dẫn" required error={fieldError("slug")} hint="Tự tạo từ tên khóa học, bạn sửa được.">
          <Input
            {...bind("slug")}
            onChange={(event) => {
              updateField("slug", event.target.value);
              setSlugManuallyEdited(true);
            }}
            placeholder="toeic-750"
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Danh mục" required error={fieldError("category_id")}>
            <Select
              id="category_id"
              value={form.category_id}
              onValueChange={(value: string) => updateField("category_id", value)}
              onBlur={() => setTouched((prev) => ({ ...prev, category_id: true }))}
              aria-invalid={Boolean(fieldError("category_id")) || undefined}
              disabled={isLoadingCategories}
            >
              <option value="">{isLoadingCategories ? "Đang tải..." : "Chọn danh mục"}</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.category_name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Trình độ">
            <Select value={form.level} onValueChange={(value: string) => updateField("level", value as CourseLevel)}>
              {LEVEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Ngôn ngữ">
            <Input value={form.language} onChange={(event) => updateField("language", event.target.value)} />
          </Field>
        </div>
        {categoryLoadError ? <ErrorState message={categoryLoadError} onRetry={loadCategories} /> : null}
      </section>

      <section className={card}>
        <h2 className={heading}>Mô tả và hình ảnh</h2>
        <Field label="Mô tả ngắn" required error={fieldError("short_description")}>
          <Input {...bind("short_description")} placeholder="Một câu nói rõ khóa học dành cho ai" />
        </Field>
        <Field label="Mô tả chi tiết" required error={fieldError("description")}>
          <Textarea {...bind("description")} rows={4} placeholder="Học viên học được gì sau khóa này?" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Link ảnh bìa" error={fieldError("thumbnail_url")}>
            <Input type="url" {...bind("thumbnail_url")} placeholder="https://" />
          </Field>
          <Field label="Link video giới thiệu" error={fieldError("trailer_url")}>
            <Input type="url" {...bind("trailer_url")} placeholder="https://" />
          </Field>
        </div>
      </section>

      <section className={card}>
        <h2 className={heading}>Học phí</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Giá bán (đồng)" error={fieldError("price")}>
            <Input {...bindPrice("price")} placeholder="4500000" />
          </Field>
          <Field label="Giá gốc (đồng)" error={fieldError("original_price")}>
            <Input {...bindPrice("original_price")} placeholder="7500000" />
          </Field>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/dashboard/teacher/courses" className="ui-btn ui-btn-outline">
          Hủy
        </Link>
        <button type="submit" disabled={isSubmitting} className="ui-btn ui-btn-primary">
          {isSubmitting ? "Đang tạo..." : "Tạo khóa học"}
        </button>
      </div>
    </form>
  );
}
