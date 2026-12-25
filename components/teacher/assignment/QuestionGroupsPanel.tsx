"use client";

import { useCallback, useState } from "react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { assignmentService } from "@/services/assignment.service";
import type { QuestionGroup } from "@/types/assignment.type";
import CollapsibleSection from "./CollapsibleSection";
import EntityModal from "./EntityModal";
import QuestionsPanel from "./QuestionsPanel";
import { BTN_DANGER, BTN_GHOST, INPUT_CLASS, nextOrderIndex } from "./shared";

type QuestionGroupsPanelProps = {
  partId: string;
  partTitle: string;
};

type GroupForm = {
  title: string;
  instructions: string;
  audioUrl: string;
  orderIndex: number;
};

type GroupField = "title" | "instructions" | "audioUrl" | "orderIndex";

const EMPTY_GROUP: GroupForm = {
  title: "",
  instructions: "",
  audioUrl: "",
  orderIndex: 0,
};

function validateGroup(form: GroupForm): Partial<Record<GroupField, string>> {
  const next: Partial<Record<GroupField, string>> = {};
  if (!form.title.trim()) next.title = "Vui lòng nhập tiêu đề nhóm.";
  if (form.audioUrl.trim() && !/^https?:\/\/\S+$/i.test(form.audioUrl.trim())) {
    next.audioUrl = "Audio URL phải bắt đầu bằng http:// hoặc https://.";
  }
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
  const mapped: Partial<Record<GroupField, string>> = {};
  for (const [key, message] of Object.entries(raw)) {
    const field = (
      key === "audio_url"
        ? "audioUrl"
        : key === "order_index"
          ? "orderIndex"
          : key
    ) as GroupField;
    if (field === "title" || field === "instructions" || field === "audioUrl" || field === "orderIndex") {
      mapped[field] = message;
    }
  }
  return mapped;
}

const invalidClass =
  "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20";

export default function QuestionGroupsPanel({
  partId,
  partTitle,
}: QuestionGroupsPanelProps) {
  const confirm = useConfirm();
  const [groups, setGroups] = useState<QuestionGroup[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<QuestionGroup | null>(null);
  const [form, setForm] = useState<GroupForm>(EMPTY_GROUP);
  const [initialForm, setInitialForm] = useState<GroupForm>(EMPTY_GROUP);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<GroupField, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const hasUnsavedChanges =
    form.title !== initialForm.title ||
    form.instructions !== initialForm.instructions ||
    form.audioUrl !== initialForm.audioUrl ||
    form.orderIndex !== initialForm.orderIndex;

  const loadGroups = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await assignmentService.listQuestionGroups(partId);
      setGroups(data);
      setLoaded(true);
    } catch (error) {
      setLoadError(
        getApiErrorMessage(
          error,
          "Không thể tải danh sách nhóm câu hỏi. Vui lòng thử lại."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [partId]);

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !loaded) loadGroups();
  };

  const openCreate = () => {
    const nextForm = { ...EMPTY_GROUP, orderIndex: nextOrderIndex(groups) };
    setEditing(null);
    setForm(nextForm);
    setInitialForm(nextForm);
    setFieldErrors({});
    setModalOpen(true);
  };

  const openEdit = (group: QuestionGroup) => {
    const nextForm = {
      title: group.title,
      instructions: group.instructions,
      audioUrl: group.audio_url ?? "",
      orderIndex: group.order_index,
    };
    setEditing(group);
    setForm(nextForm);
    setInitialForm(nextForm);
    setFieldErrors({});
    setModalOpen(true);
  };

  const updateField = <K extends GroupField>(field: K, value: GroupForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async () => {
    const validation = validateGroup(form);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      return;
    }

    setSubmitting(true);
    setFieldErrors({});

    const payload = {
      title: form.title.trim(),
      instructions: form.instructions,
      audioUrl: form.audioUrl.trim() || undefined,
      orderIndex: form.orderIndex,
    };

    try {
      if (editing) {
        await assignmentService.updateQuestionGroup(editing.id, payload);
        notify.success("Đã cập nhật nhóm câu hỏi.");
      } else {
        await assignmentService.createQuestionGroup(partId, payload);
        notify.success("Đã thêm nhóm câu hỏi.");
      }
      setModalOpen(false);
      await loadGroups();
    } catch (error) {
      const mapped = mapServerFieldErrors(getApiFieldErrors(error));
      if (Object.keys(mapped).length > 0) {
        setFieldErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(error, "Không thể lưu nhóm câu hỏi. Vui lòng thử lại.")
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (group: QuestionGroup) => {
    const confirmed = await confirm({
      title: "Xóa nhóm câu hỏi?",
      description: `Xóa "${group.title}" và tất cả câu hỏi bên trong? Thao tác này không thể hoàn tác.`,
      confirmLabel: "Xóa nhóm",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await assignmentService.deleteQuestionGroup(group.id);
      notify.success("Đã xóa nhóm câu hỏi.");
      await loadGroups();
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể xóa nhóm câu hỏi. Vui lòng thử lại.")
      );
    }
  };

  return (
    <>
      <CollapsibleSection
        level={2}
        title={`Nhóm câu hỏi — ${partTitle}`}
        subtitle={`${groups.length || "—"} nhóm`}
        expanded={expanded}
        onToggle={handleToggle}
        loading={loading}
        isEmpty={loaded && groups.length === 0}
        emptyMessage="Chưa có nhóm câu hỏi. Ví dụ: Conversation 1, Conversation 2..."
        actions={
          expanded ? (
            <button type="button" className={BTN_GHOST} onClick={openCreate}>
              + Thêm nhóm
            </button>
          ) : null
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
              onClick={loadGroups}
              className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold text-red-700 transition hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {groups.map((group) => (
              <div key={group.id} className="space-y-2">
                <div className="flex flex-col gap-2 rounded-lg border border-violet-100 bg-white px-3 py-2.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">{group.title}</p>
                    {group.instructions ? (
                      <p className="mt-1 text-xs text-slate-600">{group.instructions}</p>
                    ) : null}
                    {group.audio_url ? (
                      <p className="mt-1 truncate text-xs text-blue-600">{group.audio_url}</p>
                    ) : null}
                  </div>
                  <div className="flex gap-1.5">
                    <button type="button" className={BTN_GHOST} onClick={() => openEdit(group)}>
                      Sửa
                    </button>
                    <button type="button" className={BTN_DANGER} onClick={() => handleDelete(group)}>
                      Xóa
                    </button>
                  </div>
                </div>
                <QuestionsPanel groupId={group.id} groupTitle={group.title} />
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>

      <EntityModal
        open={modalOpen}
        title={editing ? "Sửa nhóm câu hỏi" : "Thêm nhóm câu hỏi"}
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
            placeholder="Conversation 1"
          />
          <p className="mt-1 min-h-4 text-xs text-red-500">{fieldErrors.title ?? ""}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Hướng dẫn</label>
          <textarea
            value={form.instructions}
            onChange={(e) => updateField("instructions", e.target.value)}
            aria-invalid={Boolean(fieldErrors.instructions) || undefined}
            rows={3}
            className={`${INPUT_CLASS} ${fieldErrors.instructions ? invalidClass : ""}`}
            placeholder="Directions: You will hear..."
          />
          <p className="mt-1 min-h-4 text-xs text-red-500">
            {fieldErrors.instructions ?? ""}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Audio URL</label>
          <input
            type="url"
            value={form.audioUrl}
            onChange={(e) => updateField("audioUrl", e.target.value)}
            aria-invalid={Boolean(fieldErrors.audioUrl) || undefined}
            className={`${INPUT_CLASS} ${fieldErrors.audioUrl ? invalidClass : ""}`}
            placeholder="https://..."
          />
          <p className="mt-1 min-h-4 text-xs text-red-500">
            {fieldErrors.audioUrl ?? ""}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Thứ tự</label>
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
