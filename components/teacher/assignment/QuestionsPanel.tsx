"use client";

import { useCallback, useState } from "react";
import { getApiErrorMessage } from "@/src/lib/api-error";
import { assignmentService } from "@/src/services/assignment.service";
import type { AssignmentQuestion } from "@/src/types/assignment.type";
import CollapsibleSection from "./CollapsibleSection";
import EntityModal from "./EntityModal";
import OptionsPanel from "./OptionsPanel";
import { BTN_DANGER, BTN_GHOST, INPUT_CLASS, nextOrderIndex } from "./shared";

type QuestionsPanelProps = {
  groupId: string;
  groupTitle: string;
  onNotify: (message: string, type: "success" | "error") => void;
};

type QuestionForm = {
  questionText: string;
  explanation: string;
  questionType: string;
  score: number;
  orderIndex: number;
};

const EMPTY_QUESTION: QuestionForm = {
  questionText: "",
  explanation: "",
  questionType: "single_choice",
  score: 1,
  orderIndex: 0,
};

export default function QuestionsPanel({ groupId, groupTitle, onNotify }: QuestionsPanelProps) {
  const [questions, setQuestions] = useState<AssignmentQuestion[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AssignmentQuestion | null>(null);
  const [form, setForm] = useState<QuestionForm>(EMPTY_QUESTION);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState("");

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await assignmentService.listQuestions(groupId);
      setQuestions(data);
      setLoaded(true);
    } catch {
      onNotify("Không thể tải danh sách câu hỏi.", "error");
    } finally {
      setLoading(false);
    }
  }, [groupId, onNotify]);

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !loaded) loadQuestions();
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_QUESTION, orderIndex: nextOrderIndex(questions) });
    setModalError("");
    setModalOpen(true);
  };

  const openEdit = (question: AssignmentQuestion) => {
    setEditing(question);
    setForm({
      questionText: question.question_text,
      explanation: question.explanation ?? "",
      questionType: question.question_type,
      score: question.score,
      orderIndex: question.order_index,
    });
    setModalError("");
    setModalOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.questionText.trim()) {
      setModalError("Vui lòng nhập nội dung câu hỏi.");
      return;
    }

    setSubmitting(true);
    setModalError("");

    try {
      if (editing) {
        await assignmentService.updateQuestion(editing.id, form);
        onNotify("Đã cập nhật câu hỏi.", "success");
      } else {
        console.log("groupId =", groupId);
        await assignmentService.createQuestion(groupId, form);
        onNotify("Đã thêm câu hỏi.", "success");
      }
      setModalOpen(false);
      await loadQuestions();
    } catch (error) {
      setModalError(getApiErrorMessage(error, "Không thể lưu câu hỏi."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (question: AssignmentQuestion) => {
    const confirmed = window.confirm("Xóa câu hỏi này và tất cả đáp án liên quan?");
    if (!confirmed) return;

    try {
      await assignmentService.deleteQuestion(question.id);
      onNotify("Đã xóa câu hỏi.", "success");
      await loadQuestions();
    } catch {
      onNotify("Không thể xóa câu hỏi.", "error");
    }
  };

  return (
    <>
      <CollapsibleSection
        level={3}
        title={`Câu hỏi — ${groupTitle}`}
        subtitle={`${questions.length || "—"} câu`}
        expanded={expanded}
        onToggle={handleToggle}
        loading={loading}
        isEmpty={loaded && questions.length === 0}
        emptyMessage="Chưa có câu hỏi. Thêm câu hỏi đầu tiên."
        actions={
          expanded ? (
            <button type="button" className={BTN_GHOST} onClick={openCreate}>
              + Thêm câu hỏi
            </button>
          ) : null
        }
      >
        <div className="space-y-3">
          {questions.map((question, index) => (
            <div key={question.id} className="space-y-2">
              <div className="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Câu {index + 1} • {question.score} điểm
                  </p>
                  <p className="mt-1 text-sm text-slate-800">{question.question_text}</p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" className={BTN_GHOST} onClick={() => openEdit(question)}>
                    Sửa
                  </button>
                  <button type="button" className={BTN_DANGER} onClick={() => handleDelete(question)}>
                    Xóa
                  </button>
                </div>
              </div>
              <OptionsPanel
                questionId={question.id}
                questionLabel={`Câu ${index + 1}`}
                onNotify={onNotify}
              />
            </div>
          ))}
        </div>
      </CollapsibleSection>

      <EntityModal
        open={modalOpen}
        title={editing ? "Sửa câu hỏi" : "Thêm câu hỏi"}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        isSubmitting={submitting}
        error={modalError}
      >
        <div>
          <label className="block text-sm font-medium text-slate-700">Nội dung câu hỏi</label>
          <textarea
            value={form.questionText}
            onChange={(e) => setForm((prev) => ({ ...prev, questionText: e.target.value }))}
            rows={3}
            className={INPUT_CLASS}
            placeholder="Nhập nội dung câu hỏi..."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Điểm</label>
            <input
              type="number"
              min={0}
              step={0.5}
              value={form.score}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, score: Number(e.target.value) || 0 }))
              }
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
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Giải thích
            </label>

            <textarea
              value={form.explanation}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  explanation: e.target.value,
                }))
              }
              rows={2}
              className={INPUT_CLASS}
              placeholder="Giải thích đáp án..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Loại câu hỏi
            </label>

            <select
              value={form.questionType}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  questionType: e.target.value,
                }))
              }
              className={INPUT_CLASS}
            >
              <option value="single_choice">Single Choice</option>
              <option value="multiple_choice">Multiple Choice</option>
              <option value="true_false">True / False</option>
            </select>
          </div>
        </div>
      </EntityModal>
    </>
  );
}
