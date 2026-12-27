"use client";

import { ChevronLeft, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
    if (!formData.title.trim()) nextErrors.title = "Vui lòng nhập tiêu đề study set.";
    if (!["public", "private"].includes(formData.visibility)) {
      nextErrors.visibility = "Vui lòng chọn chế độ hiển thị hợp lệ.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await flashcardService.createStudySet(formData);
      notify.success("Tạo study set thành công.");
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
          getApiErrorMessage(error, "Không thể tạo study set. Vui lòng thử lại.")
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
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="max-w-3xl space-y-4">
        <Link
          href="/dashboard/teacher/study-sets"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          Tất cả bộ thẻ
        </Link>

        <div className="soft-card p-5 sm:p-6">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-2">
                Tên bộ thẻ <span className="text-red-700">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                placeholder="VD: Từ vựng TOEIC 600"
                value={formData.title}
                onChange={handleChange}
                aria-invalid={!!errors.title}
                className="ui-field"
                autoFocus
              />
              {errors.title && <p className="mt-1.5 text-xs text-red-700">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
                Mô tả
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                placeholder="Bộ thẻ này gồm những từ nào?"
                value={formData.description}
                onChange={handleChange}
                aria-invalid={!!errors.description}
                className="ui-field"
              />
              {errors.description && <p className="mt-1.5 text-xs text-red-700">{errors.description}</p>}
            </div>

            <div>
              <label htmlFor="visibility" className="block text-sm font-medium text-slate-700 mb-2">
                Quyền xem
              </label>
              <select
                id="visibility"
                name="visibility"
                value={formData.visibility}
                onChange={handleChange}
                className="ui-field"
              >
                <option value="public">Công khai (mọi học viên đều thấy)</option>
                <option value="private">Riêng tư (chỉ bạn thấy)</option>
              </select>
              <p className="text-xs text-slate-500 mt-2">
                {formData.visibility === "public" 
                  ? "Mọi học viên trong hệ thống đều tìm được bộ thẻ này." 
                  : "Bộ thẻ sẽ ẩn cho tới khi bạn đổi quyền xem hoặc giao cho một lớp."}
              </p>
              {errors.visibility && <p className="mt-1.5 text-xs text-red-700">{errors.visibility}</p>}
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-4">
              <Link
                href="/dashboard/teacher/study-sets"
                className="ui-btn ui-btn-outline"
              >
                Hủy
              </Link>
              <button
                type="submit"
                disabled={!formData.title.trim() || isSubmitting}
                className="ui-btn ui-btn-primary"
              >
                {isSubmitting && (
                  <LoaderCircle className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" aria-hidden="true" />
                )}
                Lưu và thêm từ
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
