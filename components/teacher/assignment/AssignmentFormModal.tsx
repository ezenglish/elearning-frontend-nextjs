"use client";

import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/src/lib/api-error";
import {
  ASSIGNMENT_TYPE_OPTIONS,
  assignmentService,
} from "@/src/services/assignment.service";
import type { AssignmentType, SessionAssignment } from "@/src/types/assignment.type";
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

const DEFAULT_FORM: FormState = {
  title: "",
  description: "",
  assignmentType: "toeic_listening",
};

export default function AssignmentFormModal({
  open,
  assignment,
  onClose,
  onSuccess,
  sessionId,
}: AssignmentFormModalProps) {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const isEditing = Boolean(assignment);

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
    setError("");
  }, [open, assignment]);

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setError("Vui lòng nhập tiêu đề đề thi.");
      return;
    }
    if (!form.description.trim()) {
      setError("Vui lòng nhập mô tả.");
      return;
    }

    setSubmitting(true);
    setError("");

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
      setError(
        getApiErrorMessage(
          err,
          isEditing ? "Không thể cập nhật đề thi." : "Không thể tạo đề thi."
        )
      );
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
      error={error}
    >
      <div>
        <label className="block text-sm font-medium text-slate-700">Tiêu đề</label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
          className={INPUT_CLASS}
          placeholder="TOEIC Listening Practice Test 1"
          autoFocus
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Mô tả</label>
        <textarea
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
          rows={3}
          className={INPUT_CLASS}
          placeholder="Mô tả ngắn về đề thi..."
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700">Assignment Type</label>
        <select
          value={form.assignmentType}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, assignmentType: e.target.value as AssignmentType }))
          }
          className={SELECT_CLASS}
        >
          {ASSIGNMENT_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </EntityModal>
  );
}
