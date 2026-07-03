"use client";

import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "@/src/lib/api-error";
import { assignmentService } from "@/src/services/assignment.service";
import type { AssignmentPart } from "@/src/types/assignment.type";
import CollapsibleSection from "./CollapsibleSection";
import EntityModal from "./EntityModal";
import QuestionGroupsPanel from "./QuestionGroupsPanel";
import { BTN_DANGER, BTN_GHOST, INPUT_CLASS, nextOrderIndex } from "./shared";

type PartsPanelProps = {
  assignmentId: string;
  onNotify: (message: string, type: "success" | "error") => void;
};

type PartForm = {
  title: string;
  description: string;
  orderIndex: number;
};

const EMPTY_PART: PartForm = {
  title: "",
  description: "",
  orderIndex: 0,
};

export default function PartsPanel({ assignmentId, onNotify }: PartsPanelProps) {
  const [parts, setParts] = useState<AssignmentPart[]>([]);
  const [expanded, setExpanded] = useState(true);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AssignmentPart | null>(null);
  const [form, setForm] = useState<PartForm>(EMPTY_PART);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const loadParts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await assignmentService.listParts(assignmentId);
      setParts(data);
    } catch {
      onNotify("Không thể tải danh sách Part.", "error");
    } finally {
      setLoading(false);
    }
  }, [assignmentId, onNotify]);

  useEffect(() => {
    loadParts();
  }, [loadParts]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_PART, orderIndex: nextOrderIndex(parts) });
    setModalError("");
    setModalOpen(true);
  };

  const openEdit = (part: AssignmentPart) => {
    setEditing(part);
    setForm({
      title: part.title,
      description: part.description ?? "",
      orderIndex: part.order_index,
    });
    setModalError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setModalError("Vui lòng nhập tiêu đề Part.");
      return;
    }

    setSubmitting(true);
    setModalError("");

    const payload = {
      title: form.title,
      description: form.description.trim() || undefined,
      orderIndex: form.orderIndex,
    };

    try {
      if (editing) {
        await assignmentService.updatePart(editing.id, payload);
        onNotify("Đã cập nhật Part.", "success");
      } else {
        await assignmentService.createPart(assignmentId, payload);
        onNotify("Đã thêm Part.", "success");
      }
      setModalOpen(false);
      await loadParts();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Không thể lưu Part."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (part: AssignmentPart) => {
    const confirmed = window.confirm(`Xóa "${part.title}" và toàn bộ nội dung bên trong?`);
    if (!confirmed) return;

    try {
      await assignmentService.deletePart(part.id);
      onNotify("Đã xóa Part.", "success");
      await loadParts();
    } catch {
      onNotify("Không thể xóa Part.", "error");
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
        isEmpty={!loading && parts.length === 0}
        emptyMessage="Chưa có Part nào. Thêm Part 1, Part 2..."
        actions={
          <button type="button" className={BTN_GHOST} onClick={openCreate}>
            + Thêm Part
          </button>
        }
      >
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
              <QuestionGroupsPanel partId={part.id} partTitle={part.title} onNotify={onNotify} />
            </div>
          ))}
        </div>
      </CollapsibleSection>

      <EntityModal
        open={modalOpen}
        title={editing ? "Sửa Part" : "Thêm Part"}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={submitting}
        error={modalError}
      >
        <div>
          <label className="block text-sm font-medium text-slate-700">Tiêu đề</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            className={INPUT_CLASS}
            placeholder="Part 1 — Photographs"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Mô tả (tuỳ chọn)</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            rows={2}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Thứ tự (orderIndex)</label>
          <input
            type="number"
            min={0}
            value={form.orderIndex}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, orderIndex: Number(e.target.value) || 0 }))
            }
            className={INPUT_CLASS}
          />
        </div>
      </EntityModal>
    </>
  );
}
