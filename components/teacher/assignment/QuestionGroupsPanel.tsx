"use client";

import { useCallback, useState } from "react";
import { getApiErrorMessage } from "@/src/lib/api-error";
import { assignmentService } from "@/src/services/assignment.service";
import type { QuestionGroup } from "@/src/types/assignment.type";
import CollapsibleSection from "./CollapsibleSection";
import EntityModal from "./EntityModal";
import QuestionsPanel from "./QuestionsPanel";
import { BTN_DANGER, BTN_GHOST, INPUT_CLASS, nextOrderIndex } from "./shared";

type QuestionGroupsPanelProps = {
  partId: string;
  partTitle: string;
  onNotify: (message: string, type: "success" | "error") => void;
};

type GroupForm = {
  title: string;
  instructions: string;
  audioUrl: string;
  orderIndex: number;
};

const EMPTY_GROUP: GroupForm = {
  title: "",
  instructions: "",
  audioUrl: "",
  orderIndex: 0,
};

export default function QuestionGroupsPanel({
  partId,
  partTitle,
  onNotify,
}: QuestionGroupsPanelProps) {
  const [groups, setGroups] = useState<QuestionGroup[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<QuestionGroup | null>(null);
  const [form, setForm] = useState<GroupForm>(EMPTY_GROUP);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const loadGroups = useCallback(async () => {
  setLoading(true);
  try {
    const data = await assignmentService.listQuestionGroups(partId);

    console.log("Question Groups:", data);
    console.log(
      data.map((g) => ({
        id: g.id,
        title: g.title,
      }))
    );

    setGroups(data);
    setLoaded(true);
  } catch {
    onNotify("Không thể tải danh sách nhóm câu hỏi.", "error");
  } finally {
    setLoading(false);
  }
}, [partId, onNotify]);
  
  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !loaded) loadGroups();
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_GROUP, orderIndex: nextOrderIndex(groups) });
    setModalError("");
    setModalOpen(true);
  };

  const openEdit = (group: QuestionGroup) => {
    setEditing(group);
    setForm({
      title: group.title,
      instructions: group.instructions,
      audioUrl: group.audio_url ?? "",
      orderIndex: group.order_index,
    });
    setModalError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setModalError("Vui lòng nhập tiêu đề nhóm.");
      return;
    }

    setSubmitting(true);
    setModalError("");

    const payload = {
      title: form.title,
      instructions: form.instructions,
      audioUrl: form.audioUrl.trim() || undefined,
      orderIndex: form.orderIndex,
    };

    try {
      if (editing) {
        await assignmentService.updateQuestionGroup(editing.id, payload);
        onNotify("Đã cập nhật nhóm câu hỏi.", "success");
      } else {
        await assignmentService.createQuestionGroup(partId, payload);
        onNotify("Đã thêm nhóm câu hỏi.", "success");
      }
      setModalOpen(false);
      await loadGroups();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Không thể lưu nhóm câu hỏi."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (group: QuestionGroup) => {
    const confirmed = window.confirm(`Xóa "${group.title}" và tất cả câu hỏi bên trong?`);
    if (!confirmed) return;

    try {
      await assignmentService.deleteQuestionGroup(group.id);
      onNotify("Đã xóa nhóm câu hỏi.", "success");
      await loadGroups();
      
    } catch {
      onNotify("Không thể xóa nhóm câu hỏi.", "error");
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
              <QuestionsPanel groupId={group.id} groupTitle={group.title} onNotify={onNotify} />
            </div>
          ))}
        </div>
      </CollapsibleSection>

      <EntityModal
        open={modalOpen}
        title={editing ? "Sửa nhóm câu hỏi" : "Thêm nhóm câu hỏi"}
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
            placeholder="Conversation 1"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Hướng dẫn</label>
          <textarea
            value={form.instructions}
            onChange={(e) => setForm((prev) => ({ ...prev, instructions: e.target.value }))}
            rows={3}
            className={INPUT_CLASS}
            placeholder="Directions: You will hear..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Audio URL</label>
          <input
            type="url"
            value={form.audioUrl}
            onChange={(e) => setForm((prev) => ({ ...prev, audioUrl: e.target.value }))}
            className={INPUT_CLASS}
            placeholder="https://..."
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
      </EntityModal>
    </>
  );
}
