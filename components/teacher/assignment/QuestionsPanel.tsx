"use client";

import { useCallback, useRef, useState } from "react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { assignmentService } from "@/services/assignment.service";
import type { AssignmentQuestion } from "@/types/assignment.type";
import CollapsibleSection from "./CollapsibleSection";
import EntityModal from "./EntityModal";
import OptionsPanel from "./OptionsPanel";
import { BTN_DANGER, BTN_GHOST, INPUT_CLASS, nextOrderIndex } from "./shared";

type QuestionsPanelProps = {
  groupId: string;
  groupTitle: string;
};

type QuestionForm = {
  questionText: string;
  explanation: string;
  questionType: string;
  score: number;
  orderIndex: number;
};

type QuestionField =
  | "questionText"
  | "explanation"
  | "questionType"
  | "score"
  | "orderIndex";

const EMPTY_QUESTION: QuestionForm = {
  questionText: "",
  explanation: "",
  questionType: "single_choice",
  score: 1,
  orderIndex: 0,
};

const invalidClass =
  "border-red-300 bg-red-50/30 focus:border-red-400 focus:ring-red-400/20";

function validateQuestion(form: QuestionForm) {
  const next: Partial<Record<QuestionField, string>> = {};
  if (!form.questionText.trim()) next.questionText = "Vui lòng nhập nội dung câu hỏi.";
  if (!Number.isFinite(form.score) || form.score < 0) {
    next.score = "Điểm phải lớn hơn hoặc bằng 0.";
  }
  if (!Number.isFinite(form.orderIndex) || form.orderIndex < 0) {
    next.orderIndex = "Thứ tự không hợp lệ.";
  }
  return next;
}

function mapServerFieldErrors(raw: Record<string, string>) {
  const mapped: Partial<Record<QuestionField, string>> = {};
  for (const [key, message] of Object.entries(raw)) {
    const field = (
      key === "question_text"
        ? "questionText"
        : key === "question_type"
          ? "questionType"
          : key === "order_index"
            ? "orderIndex"
            : key
    ) as QuestionField;
    if (
      field === "questionText" ||
      field === "explanation" ||
      field === "questionType" ||
      field === "score" ||
      field === "orderIndex"
    ) {
      mapped[field] = message;
    }
  }
  return mapped;
}

export default function QuestionsPanel({ groupId, groupTitle }: QuestionsPanelProps) {
  const confirm = useConfirm();
  const [questions, setQuestions] = useState<AssignmentQuestion[]>([]);
  const [expanded, setExpanded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  // Inline add form state
  const [addFormOpen, setAddFormOpen] = useState(false);
  const [addForm, setAddForm] = useState<QuestionForm>(EMPTY_QUESTION);
  const [addSubmitting, setAddSubmitting] = useState(false);
  const [addTouched, setAddTouched] = useState<Partial<Record<QuestionField, boolean>>>({});
  const [addServerErrors, setAddServerErrors] = useState<
    Partial<Record<QuestionField, string>>
  >({});
  /** id of the question just created, so its OptionsPanel is auto-expanded */
  const [newlyCreatedId, setNewlyCreatedId] = useState<string | null>(null);

  // Edit modal state (keep modal for edit — less frequent, more fields)
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<AssignmentQuestion | null>(null);
  const [editForm, setEditForm] = useState<QuestionForm>(EMPTY_QUESTION);
  const [initialEditForm, setInitialEditForm] = useState<QuestionForm>(EMPTY_QUESTION);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const editHasUnsavedChanges =
    editForm.questionText !== initialEditForm.questionText ||
    editForm.explanation !== initialEditForm.explanation ||
    editForm.questionType !== initialEditForm.questionType ||
    editForm.score !== initialEditForm.score ||
    editForm.orderIndex !== initialEditForm.orderIndex;
  const [editTouched, setEditTouched] = useState<Partial<Record<QuestionField, boolean>>>({});
  const [editServerErrors, setEditServerErrors] = useState<
    Partial<Record<QuestionField, string>>
  >({});

  const addTextareaRef = useRef<HTMLTextAreaElement>(null);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const data = await assignmentService.listQuestions(groupId);
      setQuestions(data);
      setLoaded(true);
    } catch (error) {
      setLoadError(
        getApiErrorMessage(error, "Không thể tải danh sách câu hỏi. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  }, [groupId]);

  const handleToggle = () => {
    const next = !expanded;
    setExpanded(next);
    if (next && !loaded) loadQuestions();
  };

  // ── Inline Add ──────────────────────────────────────────────────────────────
  const openAddForm = () => {
    setAddForm({ ...EMPTY_QUESTION, orderIndex: nextOrderIndex(questions) });
    setAddTouched({});
    setAddServerErrors({});
    setAddFormOpen(true);
    setTimeout(() => addTextareaRef.current?.focus(), 60);
  };

  const cancelAddForm = () => {
    setAddFormOpen(false);
    setAddTouched({});
    setAddServerErrors({});
  };

  const addErrors = validateQuestion(addForm);
  const addFieldError = (field: QuestionField) =>
    addServerErrors[field] || (addTouched[field] ? addErrors[field] ?? "" : "");

  const updateAddField = <K extends QuestionField>(
    field: K,
    value: QuestionForm[K]
  ) => {
    setAddForm((prev) => ({ ...prev, [field]: value }));
    setAddServerErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleAddSubmit = async () => {
    setAddTouched({ questionText: true, score: true, orderIndex: true });
    if (Object.keys(addErrors).length > 0) return;

    setAddSubmitting(true);
    setAddServerErrors({});

    try {
      const created = await assignmentService.createQuestion(groupId, {
        questionText: addForm.questionText,
        explanation: addForm.explanation,
        questionType: addForm.questionType,
        score: addForm.score,
        orderIndex: addForm.orderIndex,
      });
      notify.success("Đã thêm câu hỏi.");
      setNewlyCreatedId(created.id);
      setAddFormOpen(false);
      setAddTouched({});
      await loadQuestions();
    } catch (err) {
      const mapped = mapServerFieldErrors(getApiFieldErrors(err));
      if (Object.keys(mapped).length > 0) {
        setAddServerErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(err, "Không thể thêm câu hỏi. Vui lòng thử lại.")
        );
      }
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
  const editErrors = validateQuestion(editForm);
  const editFieldError = (field: QuestionField) =>
    editServerErrors[field] || (editTouched[field] ? editErrors[field] ?? "" : "");

  const updateEditField = <K extends QuestionField>(
    field: K,
    value: QuestionForm[K]
  ) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
    setEditServerErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const openEdit = (question: AssignmentQuestion) => {
    const nextForm = {
      questionText: question.question_text,
      explanation: question.explanation ?? "",
      questionType: question.question_type,
      score: question.score,
      orderIndex: question.order_index,
    };
    setEditingQuestion(question);
    setEditForm(nextForm);
    setInitialEditForm(nextForm);
    setEditTouched({});
    setEditServerErrors({});
    setEditModalOpen(true);
  };

  const handleEditSubmit = async () => {
    setEditTouched({ questionText: true, score: true, orderIndex: true });
    if (Object.keys(editErrors).length > 0 || !editingQuestion) return;

    setEditSubmitting(true);
    setEditServerErrors({});

    try {
      await assignmentService.updateQuestion(editingQuestion.id, {
        questionText: editForm.questionText,
        explanation: editForm.explanation,
        questionType: editForm.questionType,
        score: editForm.score,
        orderIndex: editForm.orderIndex,
      });
      notify.success("Đã cập nhật câu hỏi.");
      setEditModalOpen(false);
      await loadQuestions();
    } catch (err) {
      const mapped = mapServerFieldErrors(getApiFieldErrors(err));
      if (Object.keys(mapped).length > 0) {
        setEditServerErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(err, "Không thể cập nhật câu hỏi. Vui lòng thử lại.")
        );
      }
    } finally {
      setEditSubmitting(false);
    }
  };

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = async (question: AssignmentQuestion) => {
    const confirmed = await confirm({
      title: "Xóa câu hỏi?",
      description: "Xóa câu hỏi này và tất cả đáp án liên quan? Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa câu hỏi",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await assignmentService.deleteQuestion(question.id);
      if (newlyCreatedId === question.id) setNewlyCreatedId(null);
      notify.success("Đã xóa câu hỏi.");
      await loadQuestions();
    } catch (err) {
      notify.error(
        getApiErrorMessage(err, "Không thể xóa câu hỏi. Vui lòng thử lại.")
      );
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
        isEmpty={loaded && !loadError && questions.length === 0 && !addFormOpen}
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
          {loadError ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={loadQuestions}
                className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold text-red-700 transition hover:bg-red-100"
              >
                Thử lại
              </button>
            </div>
          ) : null}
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
                    onChange={(e) => updateAddField("questionText", e.target.value)}
                    onBlur={() =>
                      setAddTouched((prev) => ({ ...prev, questionText: true }))
                    }
                    onKeyDown={handleAddKeyDown}
                    rows={2}
                    placeholder="Nhập nội dung câu hỏi..."
                    aria-invalid={Boolean(addFieldError("questionText")) || undefined}
                    className={`w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 resize-none ${
                      addFieldError("questionText")
                        ? invalidClass
                        : "border-slate-300 focus:border-blue-500 focus:ring-blue-500/20"
                    }`}
                  />
                  {addFieldError("questionText") ? (
                    <p className="mt-1 text-xs text-red-600">
                      {addFieldError("questionText")}
                    </p>
                  ) : null}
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
                        updateAddField("score", Number(e.target.value) || 0)
                      }
                      onBlur={() => setAddTouched((prev) => ({ ...prev, score: true }))}
                      aria-invalid={Boolean(addFieldError("score")) || undefined}
                      className={`${INPUT_CLASS} ${addFieldError("score") ? invalidClass : ""}`}
                    />
                    {addFieldError("score") ? (
                      <p className="mt-1 text-xs text-red-600">{addFieldError("score")}</p>
                    ) : null}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Loại câu hỏi</label>
                    <select
                      value={addForm.questionType}
                      onChange={(e) => updateAddField("questionType", e.target.value)}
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
                      onChange={(e) => updateAddField("explanation", e.target.value)}
                      placeholder="Giải thích đáp án..."
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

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
                    disabled={addSubmitting}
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
        isDirty={editHasUnsavedChanges}
      >
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Nội dung câu hỏi <span className="text-red-500">*</span>
          </label>
          <textarea
            value={editForm.questionText}
            onChange={(e) => updateEditField("questionText", e.target.value)}
            onBlur={() => setEditTouched((prev) => ({ ...prev, questionText: true }))}
            rows={3}
            aria-invalid={Boolean(editFieldError("questionText")) || undefined}
            className={`${INPUT_CLASS} ${editFieldError("questionText") ? invalidClass : ""}`}
            placeholder="Nhập nội dung câu hỏi..."
          />
          {editFieldError("questionText") ? (
            <p className="mt-1 text-xs text-red-600">{editFieldError("questionText")}</p>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Điểm</label>
            <input
              type="number"
              min={0}
              step={0.5}
              value={editForm.score}
              onChange={(e) => updateEditField("score", Number(e.target.value) || 0)}
              onBlur={() => setEditTouched((prev) => ({ ...prev, score: true }))}
              aria-invalid={Boolean(editFieldError("score")) || undefined}
              className={`${INPUT_CLASS} ${editFieldError("score") ? invalidClass : ""}`}
            />
            {editFieldError("score") ? (
              <p className="mt-1 text-xs text-red-600">{editFieldError("score")}</p>
            ) : null}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Thứ tự</label>
            <input
              type="number"
              min={0}
              value={editForm.orderIndex}
              onChange={(e) => updateEditField("orderIndex", Number(e.target.value) || 0)}
              onBlur={() => setEditTouched((prev) => ({ ...prev, orderIndex: true }))}
              aria-invalid={Boolean(editFieldError("orderIndex")) || undefined}
              className={`${INPUT_CLASS} ${editFieldError("orderIndex") ? invalidClass : ""}`}
            />
            {editFieldError("orderIndex") ? (
              <p className="mt-1 text-xs text-red-600">{editFieldError("orderIndex")}</p>
            ) : null}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Giải thích</label>
            <textarea
              value={editForm.explanation}
              onChange={(e) => updateEditField("explanation", e.target.value)}
              rows={2}
              className={INPUT_CLASS}
              placeholder="Giải thích đáp án..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Loại câu hỏi</label>
            <select
              value={editForm.questionType}
              onChange={(e) => updateEditField("questionType", e.target.value)}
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
