"use client";

import { useState, type FormEvent } from "react";
import { Library } from "lucide-react";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import api from "@/lib/axios";
import { notify } from "@/lib/notify";

export type BookValues = {
  title: string;
  publisher?: string | null;
  year?: number | null;
  description?: string | null;
};

/** Creates an exam book, or edits `book` when given. Mount it to open it. */
export default function BookFormDialog<T extends BookValues & { book_id: string }>({
  book,
  onClose,
  onSaved,
}: {
  book?: T;
  onClose: () => void;
  onSaved: (book: T) => void;
}) {
  const [form, setForm] = useState({
    title: book?.title ?? "",
    publisher: book?.publisher ?? "",
    year: book?.year?.toString() ?? "",
    description: book?.description ?? "",
    thumbnail_url: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const bind = (key: keyof typeof form) => ({
    value: form[key],
    "aria-invalid": Boolean(errors[key]),
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm({ ...form, [key]: event.target.value });
      setErrors({ ...errors, [key]: "" });
    },
  });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (!form.title.trim()) next.title = "Vui lòng nhập tên bộ đề.";
    if (form.year && !/^\d{4}$/.test(form.year)) next.year = "Năm xuất bản phải có 4 chữ số.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const changes = {
      title: form.title.trim(),
      publisher: form.publisher.trim(),
      year: form.year ? Number(form.year) : undefined,
      description: form.description.trim(),
    };
    setSaving(true);
    try {
      if (book) {
        await api.put(`/teacher/exam-books/${book.book_id}`, changes);
        onSaved({ ...book, ...changes });
        notify.success("Đã lưu thay đổi.");
      } else {
        const { data } = await api.post("/teacher/exam-books", {
          ...changes,
          publisher: changes.publisher || undefined,
          description: changes.description || undefined,
          thumbnail_url: form.thumbnail_url.trim() || undefined,
        });
        onSaved(data?.data ?? data);
        notify.success("Đã tạo bộ đề.");
      }
      onClose();
    } catch (error) {
      const fields = getApiFieldErrors(error);
      if (Object.keys(fields).some((key) => key in form)) setErrors(fields);
      else notify.error(getApiErrorMessage(error, "Chưa lưu được bộ đề. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      title={book ? "Sửa bộ đề" : "Tạo bộ đề"}
      description={book ? undefined : "Bạn thêm các bài test sau khi tạo."}
      icon={Library}
      width={520}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" form="book-form" disabled={saving}>
            {saving ? "Đang lưu..." : book ? "Lưu thay đổi" : "Tạo bộ đề"}
          </Button>
        </>
      }
    >
      <form id="book-form" onSubmit={submit} noValidate className="space-y-5">
        <Field label="Tên bộ đề" required error={errors.title}>
          <Input {...bind("title")} placeholder="Ví dụ: ETS 2025" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nhà xuất bản" error={errors.publisher}>
            <Input {...bind("publisher")} placeholder="ETS" />
          </Field>
          <Field label="Năm xuất bản" error={errors.year}>
            <Input {...bind("year")} inputMode="numeric" placeholder="2025" />
          </Field>
        </div>
        <Field label="Mô tả" optional error={errors.description}>
          <Textarea {...bind("description")} rows={3} />
        </Field>
        {book ? null : (
          <Field label="Link ảnh bìa" optional error={errors.thumbnail_url}>
            <Input {...bind("thumbnail_url")} placeholder="https://" />
          </Field>
        )}
      </form>
    </Modal>
  );
}
