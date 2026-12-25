"use client";

import { useEffect, useMemo, useState } from "react";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import {
  ASSIGNMENT_TYPE_OPTIONS,
  assignmentService,
} from "@/services/assignment.service";
import type { AssignmentType, SessionAssignment } from "@/types/assignment.type";
import EntityModal from "./EntityModal";
import { INPUT_CLASS, SELECT_CLASS } from "./shared";

type AssignmentFormModalProps = {
  open: boolean;
  assignment?: SessionAssignment | null;
  onClose: () => void;
  onSuccess: (assignment: SessionAssignment) => void;
  sessionId: string;
};

type FormState = {
  title: string;
  description: string;
  assignmentType: AssignmentType;
};

type FieldKey = "title" | "description" | "assignmentType";

const DEFAULT_FORM: FormState = {
  title: "",
  description: "",
  assignmentType: "toeic_listening",
};

const FIELD_KEYS: FieldKey[] = ["title", "description", "assignmentType"];

function mapServerFieldErrors(raw: Record<string, string>) {
  const mapped: Partial<Record<FieldKey, string>> = {};
  for (const [key, message] of Object.entries(raw)) {
    const field =
      key === "assignment_type"
        ? "assignmentType"
        : (key as FieldKey);
    if (FIELD_KEYS.includes(field)) mapped[field] = message;
  }
  return mapped;
}

export default function AssignmentFormModal({
  open,
  assignment,
  onClose,
  onSuccess,
  sessionId,
}: AssignmentFormModalProps) {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const isEditing = Boolean(assignment);
  const initialForm = useMemo<FormState>(
    () =>
      assignment
        ? {
            title: assignment.title,
            description: assignment.description,
            assignmentType: assignment.assignment_type ?? "toeic_listening",
          }
        : DEFAULT_FORM,
    [assignment]
  );
  const hasUnsavedChanges =
    form.title !== initialForm.title ||
    form.description !== initialForm.description ||
    form.assignmentType !== initialForm.assignmentType;

  const validationErrors = useMemo(() => {
    const next: Partial<Record<FieldKey, string>> = {};
    if (!form.title.trim()) next.title = "Vui lòng nhập tiêu đề đề thi.";
    if (!form.description.trim()) next.description = "Vui lòng nhập mô tả.";
    if (!form.assignmentType) next.assignmentType = "Vui lòng chọn loại bài tập.";
    return next;
  }, [form]);

  useEffect(() => {
    if (!open) return;

    if (assignment) {
      setForm({
        title: assignment.title,
        description: assignment.description,
        assignmentType: assignment.assignment_type ?? "toeic_listening",
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setServerErrors({});
    setSubmitAttempted(false);
  }, [open, assignment]);

  const fieldError = (field: FieldKey) =>
    serverErrors[field] || (submitAttempted ? validationErrors[field] ?? "" : "");

  const updateField = <K extends FieldKey>(field: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear the error as soon as the user edits that field.
    setServerErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async () => {
    setSubmitAttempted(true);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setServerErrors({});

    try {
      const result = isEditing
        ? await assignmentService.update(assignment!.id, {
            title: form.title,
            description: form.description,
            assignmentType: form.assignmentType,
          })
        : await assignmentService.create(sessionId, form);

      onSuccess(result);
      onClose();
    } catch (err) {
      const mapped = mapServerFieldErrors(getApiFieldErrors(err));
      if (Object.keys(mapped).length > 0) {
        setServerErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(
            err,
            isEditing ? "Không thể cập nhật đề thi." : "Không thể tạo đề thi."
          )
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <EntityModal
      open={open}
      title={isEditing ? "Chỉnh sửa Assignment" : "Tạo Assignment mới"}
      onClose={onClose}
      onSubmit={handleSubmit}
      isSubmitting={submitting}
      submitLabel={isEditing ? "Cập nhật" : "Tạo Assignment"}
      isDirty={hasUnsavedChanges}
    >
      <div>
        <label className="block text-sm font-medium text-slate-700">
          Tiêu đề <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => updateField("title", e.target.value)}
          aria-invalid={Boolean(fieldError("title")) || undefined}
          className={`${INPUT_CLASS} ${
            fieldError("title")
              ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20"
              : ""
          }`}
          placeholder="TOEIC Listening Practice Test 1"
          autoFocus
        />
        <p className="mt-1 min-h-4 text-xs text-red-500">{fieldError("title")}</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">
          Mô tả <span className="text-red-500">*</span>
        </label>
        <textarea
          value={form.description}
          onChange={(e) => updateField("description", e.target.value)}
          aria-invalid={Boolean(fieldError("description")) || undefined}
          rows={3}
          className={`${INPUT_CLASS} ${
            fieldError("description")
              ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20"
              : ""
          }`}
          placeholder="Mô tả ngắn về đề thi..."
        />
        <p className="mt-1 min-h-4 text-xs text-red-500">
          {fieldError("description")}
        </p>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Assignment Type</label>
        <select
          value={form.assignmentType}
          onChange={(e) =>
            updateField("assignmentType", e.target.value as AssignmentType)
          }
          aria-invalid={Boolean(fieldError("assignmentType")) || undefined}
          className={`${SELECT_CLASS} ${
            fieldError("assignmentType")
              ? "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20"
              : ""
          }`}
        >
          {ASSIGNMENT_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <p className="mt-1 min-h-4 text-xs text-red-500">
          {fieldError("assignmentType")}
        </p>
      </div>
    </EntityModal>
  );
}
