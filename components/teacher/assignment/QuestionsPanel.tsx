"use client";

import { useCallback, useRef, useState } from "react";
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

  // Inline add form state
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [addForm, setAddForm] = useState<QuestionForm>(EMPTY_QUESTION);
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addError, setAddError] = useState("");
  /** id of the question just created, so its OptionsPanel is auto-expanded */
  const [newlyCreatedId, setNewlyCreatedId] = useState<string | null>(null);

  // Edit modal state (keep modal for edit — less frequent, more fields)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<AssignmentQuestion | null>(null);
  const [editForm, setEditForm] = useState<QuestionForm>(EMPTY_QUESTION);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState("");

  const addTextareaRef = useRef<HTMLTextAreaElement>(null);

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

  // ── Inline Add ──────────────────────────────────────────────────────────────
  const openAddForm = () => {
    setAddForm({ ...EMPTY_QUESTION, orderIndex: nextOrderIndex(questions) });
    setAddError("");
    setAddFormOpen(true);
    setTimeout(() => addTextareaRef.current?.focus(), 60);
  };

  const cancelAddForm = () => {
    setAddFormOpen(false);
    setAddError("");
  };

  const handleAddSubmit = async () => {
    if (!addForm.questionText.trim()) {
      setAddError("Vui lòng nhập nội dung câu hỏi.");
      return;
    }

    setAddSubmitting(true);
    setAddError("");

    try {
      const created = await assignmentService.createQuestion(groupId, {
        questionText: addForm.questionText,
        explanation: addForm.explanation,
        questionType: addForm.questionType,
        score: addForm.score,
        orderIndex: addForm.orderIndex,
      });
      onNotify("Đã thêm câu hỏi.", "success");
      setNewlyCreatedId(created.id);
      setAddFormOpen(false);
      await loadQuestions();
    } catch (err) {
      setAddError(getApiErrorMessage(err, "Không thể thêm câu hỏi."));
    } finally {
      setAddSubmitting(false);
    }
  };

  const handleAddKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Ctrl/Cmd + Enter to submit
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleAddSubmit();
    }
    // Escape to cancel
    if (e.key === "Escape") {
      cancelAddForm();
    }
  };

  // ── Edit Modal ──────────────────────────────────────────────────────────────
  const openEdit = (question: AssignmentQuestion) => {
    setEditingQuestion(question);
    setEditForm({
      questionText: question.question_text,
      explanation: question.explanation ?? "",
      questionType: question.question_type,
      score: question.score,
      orderIndex: question.order_index,
    });
    setEditError("");
    setEditModalOpen(true);
  };

  const handleEditSubmit = async () => {
    if (!editForm.questionText.trim()) {
      setEditError("Vui lòng nhập nội dung câu hỏi.");
      return;
    }
    if (!editingQuestion) return;

    setEditSubmitting(true);
    setEditError("");

    try {
      await assignmentService.updateQuestion(editingQuestion.id, {
        questionText: editForm.questionText,
        explanation: editForm.explanation,
        questionType: editForm.questionType,
        score: editForm.score,
        orderIndex: editForm.orderIndex,
      });
      onNotify("Đã cập nhật câu hỏi.", "success");
      setEditModalOpen(false);
      await loadQuestions();
    } catch (err) {
      setEditError(getApiErrorMessage(err, "Không thể cập nhật câu hỏi."));
    } finally {
      setEditSubmitting(false);
    }
  };

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = async (question: AssignmentQuestion) => {
    const confirmed = window.confirm("Xóa câu hỏi này và tất cả đáp án liên quan?");
    if (!confirmed) return;

    try {
      await assignmentService.deleteQuestion(question.id);
      if (newlyCreatedId === question.id) setNewlyCreatedId(null);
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
        isEmpty={loaded && questions.length === 0 && !addFormOpen}
        emptyMessage={'Chưa có câu hỏi. Nhấn "+ Thêm câu hỏi" để bắt đầu.'}
        actions={
          expanded ? (
            <button type="button" className={BTN_GHOST} onClick={openAddForm}>
              + Thêm câu hỏi
            </button>
          ) : null
        }
      >
        <div className="space-y-3">
          {/* Question list */}
          {questions.map((question, index) => (
            <div key={question.id} className="space-y-1">
              {/* Question card */}
              <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
                      {index + 1}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      {question.score} điểm
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-800">
                    {question.question_text}
                  </p>
                  {question.explanation && (
                    <p className="mt-1 text-xs italic text-slate-500">
                      💡 {question.explanation}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    type="button"
                    className={BTN_GHOST}
                    onClick={() => openEdit(question)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className={BTN_DANGER}
                    onClick={() => handleDelete(question)}
                  >
                    Xóa
                  </button>
                </div>
              </div>

              {/* Options (answer table) */}
              <OptionsPanel
                questionId={question.id}
                questionIndex={index + 1}
                onNotify={onNotify}
                defaultExpanded={newlyCreatedId === question.id}
              />
            </div>
          ))}

          {/* Inline Add Form */}
          {addFormOpen && (
            <div className="overflow-hidden rounded-xl border border-blue-200 bg-blue-50/40 shadow-sm">
              {/* Form header */}
              <div className="flex items-center gap-2 border-b border-blue-100 bg-blue-50/60 px-3 py-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-blue-700">
                  {questions.length + 1}
                </span>
                <span className="text-sm font-semibold text-blue-800">Câu hỏi mới</span>
                <span className="ml-auto text-[11px] text-blue-500">
                  <kbd className="rounded border border-blue-200 bg-white px-1 py-0.5 font-mono text-[10px]">Ctrl+Enter</kbd>{" "}
                  để lưu •{" "}
                  <kbd className="rounded border border-blue-200 bg-white px-1 py-0.5 font-mono text-[10px]">Esc</kbd>{" "}
                  để hủy
                </span>
              </div>

              <div className="px-3 py-3 space-y-3">
                {/* Question text */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nội dung câu hỏi <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    ref={addTextareaRef}
                    value={addForm.questionText}
                    onChange={(e) =>
                      setAddForm((prev) => ({ ...prev, questionText: e.target.value }))
                    }
                    onKeyDown={handleAddKeyDown}
                    rows={2}
                    placeholder="Nhập nội dung câu hỏi..."
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none"
                  />
                </div>

                {/* Row 2: score + type + explanation */}
                <div className="grid gap-2 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Điểm</label>
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={addForm.score}
                      onChange={(e) =>
                        setAddForm((prev) => ({ ...prev, score: Number(e.target.value) || 0 }))
                      }
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Loại câu hỏi</label>
                    <select
                      value={addForm.questionType}
                      onChange={(e) =>
                        setAddForm((prev) => ({ ...prev, questionType: e.target.value }))
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="single_choice">Single Choice</option>
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="true_false">True / False</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Giải thích (tùy chọn)
                    </label>
                    <input
                      type="text"
                      value={addForm.explanation}
                      onChange={(e) =>
                        setAddForm((prev) => ({ ...prev, explanation: e.target.value }))
                      }
                      placeholder="Giải thích đáp án..."
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                {/* Error */}
                {addError && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {addError}
                  </p>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={cancelAddForm}
                    disabled={addSubmitting}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 disabled:opacity-50"
                  >
                    Hủy
                  </button>
                  <button
                    type="button"
                    onClick={handleAddSubmit}
                    disabled={addSubmitting || !addForm.questionText.trim()}
                    className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {addSubmitting ? "Đang lưu…" : "Lưu câu hỏi →"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Quick-add button at bottom when list is non-empty */}
          {loaded && questions.length > 0 && !addFormOpen && (
            <button
              type="button"
              onClick={openAddForm}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 py-2 text-xs font-semibold text-slate-500 transition hover:border-blue-400 hover:bg-blue-50/40 hover:text-blue-700"
            >
              <span className="text-base leading-none">+</span>
              Thêm câu hỏi
            </button>
          )}
        </div>
      </CollapsibleSection>

      {/* Edit Modal (kept for editing, less frequent action) */}
      <EntityModal
        open={editModalOpen}
        title="Sửa câu hỏi"
        onClose={() => setEditModalOpen(false)}
        onSubmit={handleEditSubmit}
        isSubmitting={editSubmitting}
        error={editError}
      >
        <div>
          <label className="block text-sm font-medium text-slate-700">Nội dung câu hỏi</label>
          <textarea
            value={editForm.questionText}
            onChange={(e) => setEditForm((prev) => ({ ...prev, questionText: e.target.value }))}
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
              value={editForm.score}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, score: Number(e.target.value) || 0 }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Thứ tự</label>
            <input
              type="number"
              min={0}
              value={editForm.orderIndex}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, orderIndex: Number(e.target.value) || 0 }))
              }
              className={INPUT_CLASS}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Giải thích</label>
            <textarea
              value={editForm.explanation}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, explanation: e.target.value }))
              }
              rows={2}
              className={INPUT_CLASS}
              placeholder="Giải thích đáp án..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Loại câu hỏi</label>
            <select
              value={editForm.questionType}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, questionType: e.target.value }))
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
