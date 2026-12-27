"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import Field from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";

export default function CreateStudySetPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    visibility: "public",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: Record<string, string> = {};
    if (!formData.title.trim()) nextErrors.title = "Vui lòng nhập tên bộ thẻ.";
    if (!["public", "private"].includes(formData.visibility)) {
      nextErrors.visibility = "Vui lòng chọn chế độ hiển thị hợp lệ.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await flashcardService.createStudySet(formData);
      notify.success("Đã tạo bộ thẻ.");
      router.push(`/dashboard/teacher/study-sets/${res.study_set_id}`);
    } catch (error) {
      console.error("Failed to create study set", error);
      const fieldErrors = getApiFieldErrors(error);
      const mapped: Record<string, string> = {};
      if (fieldErrors.title || fieldErrors.name) mapped.title = fieldErrors.title || fieldErrors.name;
      if (fieldErrors.description) mapped.description = fieldErrors.description;
      if (fieldErrors.visibility) mapped.visibility = fieldErrors.visibility;
      if (Object.keys(mapped).length > 0) {
        setErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(error, "Không thể tạo bộ thẻ. Vui lòng thử lại.")
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Tạo bộ thẻ"
      subtitle="Đặt tên và quyền xem, sau đó thêm từ vựng."
      back={{ label: "Tất cả bộ thẻ", href: "/dashboard/teacher/study-sets" }}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <form onSubmit={handleSubmit} noValidate className="soft-card max-w-[720px] space-y-5 p-6">
        <Field label="Tên bộ thẻ" required error={errors.title}>
          <input
            type="text"
            name="title"
            placeholder="Ví dụ: Từ vựng TOEIC 600"
            value={formData.title}
            onChange={handleChange}
            aria-invalid={!!errors.title}
            className="ui-field"
            autoFocus
          />
        </Field>
        <Field label="Mô tả" optional error={errors.description}>
          <textarea
            name="description"
            rows={4}
            placeholder="Bộ thẻ này gồm những từ nào?"
            value={formData.description}
            onChange={handleChange}
            aria-invalid={!!errors.description}
            className="ui-field"
          />
        </Field>
        <Field
          label="Quyền xem"
          error={errors.visibility}
          hint={
            formData.visibility === "public"
              ? "Mọi học viên trong hệ thống đều tìm được bộ thẻ này."
              : "Học viên chưa thấy bộ thẻ cho tới khi bạn đổi quyền xem."
          }
        >
          <Select
            value={formData.visibility}
            onValueChange={(visibility: string) => setFormData((prev) => ({ ...prev, visibility }))}
          >
            <option value="public">Công khai (mọi học viên đều thấy)</option>
            <option value="private">Riêng tư (chỉ bạn thấy)</option>
          </Select>
        </Field>
        <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
          <Link href="/dashboard/teacher/study-sets" className="ui-btn ui-btn-outline">
            Hủy
          </Link>
          <button type="submit" disabled={isSubmitting} className="ui-btn ui-btn-primary">
            {isSubmitting ? "Đang lưu..." : "Lưu và thêm từ"}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
