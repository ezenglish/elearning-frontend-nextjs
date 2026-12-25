"use client";

import { useCallback, useEffect, useState } from "react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { assignmentService } from "@/services/assignment.service";
import type { AssignmentPart } from "@/types/assignment.type";
import CollapsibleSection from "./CollapsibleSection";
import EntityModal from "./EntityModal";
import QuestionGroupsPanel from "./QuestionGroupsPanel";
import { BTN_DANGER, BTN_GHOST, INPUT_CLASS, nextOrderIndex } from "./shared";

type PartsPanelProps = {
  assignmentId: string;
};

type PartForm = {
  title: string;
  description: string;
  orderIndex: number;
};

type PartField = "title" | "description" | "orderIndex";

const EMPTY_PART: PartForm = {
  title: "",
  description: "",
  orderIndex: 0,
};

function validatePart(form: PartForm): Partial<Record<PartField, string>> {
  const next: Partial<Record<PartField, string>> = {};
  if (!form.title.trim()) next.title = "Vui lòng nhập tiêu đề Part.";
  if (
    !Number.isFinite(form.orderIndex) ||
    !Number.isInteger(form.orderIndex) ||
    form.orderIndex < 0
  ) {
    next.orderIndex = "Thứ tự phải là số nguyên không âm.";
  }
  return next;
}

function mapServerFieldErrors(raw: Record<string, string>) {
  const mapped: Partial<Record<PartField, string>> = {};
  for (const [key, message] of Object.entries(raw)) {
    const field =
      key === "order_index" ? "orderIndex" : (key as PartField);
    if (field === "title" || field === "description" || field === "orderIndex") {
      mapped[field] = message;
    }
  }
  return mapped;
}

const invalidClass =
  "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20";

export default function PartsPanel({ assignmentId }: PartsPanelProps) {
  const confirm = useConfirm();
  const [parts, setParts] = useState<AssignmentPart[]>([]);
  const [expanded, setExpanded] = useState(true);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AssignmentPart | null>(null);
  const [form, setForm] = useState<PartForm>(EMPTY_PART);
  const [initialForm, setInitialForm] = useState<PartForm>(EMPTY_PART);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<PartField, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const hasUnsavedChanges =
    form.title !== initialForm.title ||
    form.description !== initialForm.description ||
    form.orderIndex !== initialForm.orderIndex;

  const loadParts = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await assignmentService.listParts(assignmentId);
      setParts(data);
    } catch (error) {
      setLoadError(
        getApiErrorMessage(error, "Không thể tải danh sách Part. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  }, [assignmentId]);

  useEffect(() => {
    loadParts();
  }, [loadParts]);

  const openCreate = () => {
    const nextForm = { ...EMPTY_PART, orderIndex: nextOrderIndex(parts) };
    setEditing(null);
    setForm(nextForm);
    setInitialForm(nextForm);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (part: AssignmentPart) => {
    const nextForm = {
      title: part.title,
      description: part.description ?? "",
      orderIndex: part.order_index,
    };
    setEditing(part);
    setForm(nextForm);
    setInitialForm(nextForm);
    setFieldErrors({});
    setModalOpen(true);
  };

  const updateField = <K extends PartField>(field: K, value: PartForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async () => {
    const validation = validatePart(form);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      orderIndex: form.orderIndex,
    };

    try {
      if (editing) {
        await assignmentService.updatePart(editing.id, payload);
        notify.success("Đã cập nhật Part.");
      } else {
        await assignmentService.createPart(assignmentId, payload);
        notify.success("Đã thêm Part.");
      }
      setModalOpen(false);
      await loadParts();
    } catch (error) {
      const mapped = mapServerFieldErrors(getApiFieldErrors(error));
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
      } else {
        notify.error(getApiErrorMessage(error, "Không thể lưu Part. Vui lòng thử lại."));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (part: AssignmentPart) => {
    const confirmed = await confirm({
      title: "Xóa Part?",
      description: `Xóa "${part.title}" và toàn bộ nội dung bên trong? Thao tác này không thể hoàn tác.`,
      confirmLabel: "Xóa Part",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await assignmentService.deletePart(part.id);
      notify.success("Đã xóa Part.");
      await loadParts();
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể xóa Part. Vui lòng thử lại.")
      );
    }
  };

  return (
    <>
      <CollapsibleSection
        level={1}
        title="Parts"
        subtitle={`${parts.length} part${parts.length !== 1 ? "s" : ""} • TOEIC Listening Part 1–4`}
        expanded={expanded}
        onToggle={() => setExpanded((value) => !value)}
        loading={loading}
        isEmpty={!loading && !loadError && parts.length === 0}
        emptyMessage="Chưa có Part nào. Thêm Part 1, Part 2..."
        actions={
          <button type="button" className={BTN_GHOST} onClick={openCreate}>
            + Thêm Part
          </button>
        }
      >
        {loadError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={loadParts}
              className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold text-red-700 transition hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {parts.map((part) => (
              <div key={part.id} className="space-y-2">
                <div className="flex flex-col gap-2 rounded-lg border border-blue-100 bg-white px-3 py-2.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {part.title}
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        #{part.order_index + 1}
                      </span>
                    </p>
                    {part.description ? (
                      <p className="mt-1 text-xs text-slate-600">{part.description}</p>
                    ) : null}
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" className={BTN_GHOST} onClick={() => openEdit(part)}>
                      Sửa
                    </button>
                    <button type="button" className={BTN_DANGER} onClick={() => handleDelete(part)}>
                      Xóa
                    </button>
                  </div>
                </div>
                <QuestionGroupsPanel partId={part.id} partTitle={part.title} />
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>

      <EntityModal
        open={modalOpen}
        title={editing ? "Sửa Part" : "Thêm Part"}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={submitting}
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
            aria-invalid={Boolean(fieldErrors.title) || undefined}
            className={`${INPUT_CLASS} ${fieldErrors.title ? invalidClass : ""}`}
            placeholder="Part 1 — Photographs"
          />
          <p className="mt-1 min-h-4 text-xs text-red-500">{fieldErrors.title ?? ""}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Mô tả (tuỳ chọn)</label>
          <textarea
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            aria-invalid={Boolean(fieldErrors.description) || undefined}
            rows={2}
            className={`${INPUT_CLASS} ${fieldErrors.description ? invalidClass : ""}`}
          />
          <p className="mt-1 min-h-4 text-xs text-red-500">
            {fieldErrors.description ?? ""}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Thứ tự (orderIndex)</label>
          <input
            type="number"
            min={0}
            value={form.orderIndex}
            onChange={(e) =>
              updateField("orderIndex", Number(e.target.value) || 0)
            }
            aria-invalid={Boolean(fieldErrors.orderIndex) || undefined}
            className={`${INPUT_CLASS} ${fieldErrors.orderIndex ? invalidClass : ""}`}
          />
          <p className="mt-1 min-h-4 text-xs text-red-500">
            {fieldErrors.orderIndex ?? ""}
          </p>
        </div>
      </EntityModal>
    </>
  );
}
