"use client";

import { ChevronDown } from "lucide-react";
import Field from "@/components/ui/field";
import { ASSIGNMENT_TYPE_OPTIONS } from "@/services/assignment.service";

export type InfoForm = { title: string; description: string; assignmentType: string };

export const infoErrors = (form: InfoForm) => ({
  title: form.title.trim() ? "" : "Nhập tên bài tập.",
  description: form.description.trim() ? "" : "Nhập lời dặn cho học viên.",
});

/** Name, type and note of a homework, on the start page and in the edit dialog. */
export default function InfoFields({
  form,
  onChange,
  showErrors,
}: {
  form: InfoForm;
  onChange: (form: InfoForm) => void;
  showErrors: boolean;
}) {
  const errors = infoErrors(form);
  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row">
        <Field label="Tên bài tập" required className="min-w-0 flex-1" error={showErrors ? errors.title : ""}>
          <input
            className="ui-field h-12"
            maxLength={255}
            value={form.title}
            placeholder="Ví dụ: Bài tập Part 3, buổi 8"
            aria-invalid={(showErrors && Boolean(errors.title)) || undefined}
            onChange={(event) => onChange({ ...form, title: event.target.value })}
          />
        </Field>
        <Field label="Loại bài tập" className="min-w-0 flex-1">
          <span className="relative block">
            <select
              className="ui-field h-12 appearance-none pr-10"
              value={form.assignmentType}
              onChange={(event) => onChange({ ...form, assignmentType: event.target.value })}
            >
              {ASSIGNMENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-3.5 h-5 w-5 text-slate-500"
              aria-hidden="true"
            />
          </span>
        </Field>
      </div>
      <Field
        label="Lời dặn cho học viên"
        required
        error={showErrors ? errors.description : ""}
      >
        <textarea
          className="ui-field min-h-24"
          value={form.description}
          placeholder="Ví dụ: Nghe mỗi đoạn tối đa 2 lần trước khi chọn đáp án."
          aria-invalid={(showErrors && Boolean(errors.description)) || undefined}
          onChange={(event) => onChange({ ...form, description: event.target.value })}
        />
      </Field>
    </>
  );
}
