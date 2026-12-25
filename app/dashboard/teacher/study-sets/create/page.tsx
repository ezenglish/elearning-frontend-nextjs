"use client";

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
      roleLabel="Giáo viên"
      title="Create Study Set"
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/teacher/study-sets"
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Create Study Set</h1>
            <p className="text-slate-500 mt-1">Set up a new collection of flashcards</p>
          </div>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-xl shadow-sm border border-slate-200">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                placeholder="e.g. TOEIC 600 Vocabulary"
                value={formData.title}
                onChange={handleChange}
                aria-invalid={!!errors.title}
                className={`w-full px-4 py-2.5 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors ${
                  errors.title ? "border-red-500" : "border-slate-300"
                }`}
                autoFocus
              />
              {errors.title && <p className="mt-1.5 text-xs text-red-600">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                placeholder="Briefly describe what this study set is about..."
                value={formData.description}
                onChange={handleChange}
                aria-invalid={!!errors.description}
                className={`w-full px-4 py-2.5 bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors ${
                  errors.description ? "border-red-500" : "border-slate-300"
                }`}
              />
              {errors.description && <p className="mt-1.5 text-xs text-red-600">{errors.description}</p>}
            </div>

            <div>
              <label htmlFor="visibility" className="block text-sm font-medium text-slate-700 mb-2">
                Visibility
              </label>
              <select
                id="visibility"
                name="visibility"
                value={formData.visibility}
                onChange={handleChange}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"
              >
                <option value="public">Public (Visible to all students)</option>
                <option value="private">Private (Only visible to you)</option>
              </select>
              <p className="text-xs text-slate-500 mt-2">
                {formData.visibility === "public" 
                  ? "Public sets can be found by any student in the system." 
                  : "Private sets are hidden until you change their visibility or assign them to a class."}
              </p>
              {errors.visibility && <p className="mt-1.5 text-xs text-red-600">{errors.visibility}</p>}
            </div>

            <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-4">
              <Link
                href="/dashboard/teacher/study-sets"
                className="px-6 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={!formData.title.trim() || isSubmitting}
                className="px-6 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
              >
                {isSubmitting && (
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                Save and Continue
              </button>
            </div>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
