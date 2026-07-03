"use client";

import { useCallback, useState } from "react";
import { getApiErrorMessage } from "@/src/lib/api-error";
import { assignmentService } from "@/src/services/assignment.service";
import type { QuestionOption } from "@/src/types/assignment.type";
import CollapsibleSection from "./CollapsibleSection";
import EntityModal from "./EntityModal";
import {
  BTN_DANGER,
  BTN_GHOST,
  INPUT_CLASS,
  nextOrderIndex,
} from "./shared";

type OptionsPanelProps = {
  questionId: string;
  questionLabel: string;
  onNotify: (message: string, type: "success" | "error") => void;
};

type OptionForm = {
  optionLabel: string;
  optionText: string;
  isCorrect: boolean;
  orderIndex: number;
};

const EMPTY_OPTION: OptionForm = {
  optionLabel: "A",
  optionText: "",
  isCorrect: false,
  orderIndex: 0,
};

const OPTION_LABELS = ["A", "B", "C", "D"];

export default function OptionsPanel({ questionId, questionLabel, onNotify }: OptionsPanelProps) {
  const [options, setOptions] = useState<QuestionOption[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<QuestionOption | null>(null);
  const [form, setForm] = useState<OptionForm>(EMPTY_OPTION);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const loadOptions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await assignmentService.listOptions(questionId);
      setOptions(data);
      setLoaded(true);
    } catch {
      onNotify("Không thể tải danh sách đáp án.", "error");
    } finally {
      setLoading(false);
    }
  }, [questionId, onNotify]);

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !loaded) loadOptions();
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_OPTION,
      optionLabel: OPTION_LABELS[options.length] ?? "A",
      orderIndex: nextOrderIndex(options),
    });
    setModalError("");
    setModalOpen(true);
  };

  const openEdit = (option: QuestionOption) => {
    setEditing(option);
    setForm({
      optionLabel: option.option_label,
      optionText: option.option_text,
      isCorrect: option.is_correct,
      orderIndex: option.order_index,
    });
    setModalError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.optionLabel.trim() || !form.optionText.trim()) {
      setModalError("Vui lòng nhập nhãn và nội dung đáp án.");
      return;
    }

    setSubmitting(true);
    setModalError("");

    try {
      if (editing) {
        await assignmentService.updateOption(editing.id, form);
        onNotify("Đã cập nhật đáp án.", "success");
      } else {
        await assignmentService.createOption(questionId, form);
        onNotify("Đã thêm đáp án.", "success");
      }
      setModalOpen(false);
      await loadOptions();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Không thể lưu đáp án."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (option: QuestionOption) => {
    const confirmed = window.confirm(`Xóa đáp án ${option.option_label}?`);
    if (!confirmed) return;

    try {
      await assignmentService.deleteOption(option.id);
      onNotify("Đã xóa đáp án.", "success");
      await loadOptions();
    } catch {
      onNotify("Không thể xóa đáp án.", "error");
    }
  };

  return (
    <>
      <CollapsibleSection
        level={4}
        title={`Đáp án — ${questionLabel}`}
        subtitle={`${options.length || "—"} lựa chọn`}
        expanded={expanded}
        onToggle={handleToggle}
        loading={loading}
        isEmpty={loaded && options.length === 0}
        emptyMessage="Chưa có đáp án. Thêm 4 lựa chọn A/B/C/D."
        actions={
          expanded ? (
            <button type="button" className={BTN_GHOST} onClick={openCreate}>
              + Thêm đáp án
            </button>
          ) : null
        }
      >
        <ul className="space-y-2">
          {options.map((option) => (
            <li
              key={option.id}
              className={`flex flex-col gap-2 rounded-lg border px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between ${
                option.is_correct
                  ? "border-emerald-200 bg-emerald-50/50"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700">
                    {option.option_label}
                  </span>
                  {option.is_correct ? (
                    <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-700">
                      Đúng
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm text-slate-700">{option.option_text}</p>
              </div>
              <div className="flex gap-1.5">
                <button type="button" className={BTN_GHOST} onClick={() => openEdit(option)}>
                  Sửa
                </button>
                <button type="button" className={BTN_DANGER} onClick={() => handleDelete(option)}>
                  Xóa
                </button>
              </div>
            </li>
          ))}
        </ul>
      </CollapsibleSection>

      <EntityModal
        open={modalOpen}
        title={editing ? "Sửa đáp án" : "Thêm đáp án"}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={submitting}
        error={modalError}
      >
        <div>
          <label className="block text-sm font-medium text-slate-700">Nhãn (A/B/C/D)</label>
          <select
            value={form.optionLabel}
            onChange={(e) => setForm((prev) => ({ ...prev, optionLabel: e.target.value }))}
            className={INPUT_CLASS}
          >
            {OPTION_LABELS.map((label) => (
              <option key={label} value={label}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Nội dung đáp án</label>
          <textarea
            value={form.optionText}
            onChange={(e) => setForm((prev) => ({ ...prev, optionText: e.target.value }))}
            rows={2}
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Thứ tự</label>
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
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="radio"
            name={`correct-${questionId}`}
            checked={form.isCorrect}
            onChange={() => setForm((prev) => ({ ...prev, isCorrect: true }))}
            className="h-4 w-4 text-blue-600"
          />
          Đáp án đúng
        </label>
      </EntityModal>
    </>
  );
}
