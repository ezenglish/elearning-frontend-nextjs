"use client";

import { Flag } from "lucide-react";
import { RichText } from "./RichText";
import { correctOptionId, isTextHidden, optionLabel, visibleOptions } from "@/lib/exam-room";
import type { QuestionResponse } from "@/types/exam-test";

interface QuestionItemProps {
  question: QuestionResponse;
  partNo: number;
  selectedId?: string;
  /** Show the right answer, the explanation and the translation. */
  revealed: boolean;
  showVi?: boolean;
  /** Without it the options are read-only. */
  onSelect?: (optionId: string) => void;
  disabled?: boolean;
  /** The question the A/B/C/D keys answer. */
  isCurrent?: boolean;
  onFocus?: () => void;
  flagged?: boolean;
  onFlag?: (flagged: boolean) => void;
  /** Say "Bỏ qua" when nothing was chosen; only makes sense for a finished test. */
  showSkipped?: boolean;
  /** Save and note buttons, not used in a mock exam. */
  tools?: React.ReactNode;
}

const STATUS = {
  correct: { label: "Đúng", className: "border-green-300 bg-green-50 text-green-800" },
  wrong: { label: "Sai", className: "border-red-300 bg-red-50 text-red-800" },
  skipped: { label: "Bỏ qua", className: "border-border bg-slate-100 text-slate-700" },
};

/** One question, the same in the exam room, the review screen and saved lists. */
export function QuestionItem({
  question,
  partNo,
  selectedId,
  revealed,
  showVi = false,
  onSelect,
  disabled = false,
  isCurrent = false,
  onFocus,
  flagged = false,
  onFlag,
  showSkipped = false,
  tools,
}: QuestionItemProps) {
  const correctId = correctOptionId(question);
  const hideText = isTextHidden(partNo) && !revealed;
  const status = STATUS[!selectedId ? "skipped" : selectedId === correctId ? "correct" : "wrong"];
  const explanation = (showVi && question.explanation_vi) || question.explanation || question.explanation_vi;
  const readOnly = !onSelect || revealed;

  return (
    <section
      aria-label={`Câu ${question.question_no}`}
      onFocus={onFocus}
      className={`space-y-4 rounded-xl border bg-surface p-4 text-[length:var(--exam-text,1rem)] sm:p-5 ${
        isCurrent ? "border-primary" : "border-border"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium leading-snug text-slate-900">
            {question.question_no}. {!hideText && question.question_text}
          </p>
          {revealed && showVi && question.question_text_vi && (
            <p className="mt-1 text-slate-600">{question.question_text_vi}</p>
          )}
        </div>
        {revealed && (selectedId || showSkipped) && (
          <span className={`shrink-0 rounded-md border px-2 py-0.5 text-sm font-semibold ${status.className}`}>
            {status.label}
          </span>
        )}
        {onFlag && (
          <button
            type="button"
            aria-pressed={flagged}
            onClick={() => onFlag(!flagged)}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-semibold ${
              flagged ? "border-amber-400 bg-amber-50 text-amber-900" : "border-border bg-surface text-slate-700"
            }`}
          >
            <Flag className={`h-4 w-4 ${flagged ? "fill-current" : ""}`} aria-hidden="true" />
            {flagged ? "Đã đánh dấu" : "Đánh dấu"}
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {visibleOptions(partNo, question.options).map((option, index) => {
          const checked = selectedId === option.option_id;
          const isCorrect = option.option_id === correctId;
          const tone = !revealed
            ? checked
              ? "border-primary bg-primary-light text-slate-900"
              : `border-slate-300 bg-surface text-slate-800 ${readOnly ? "" : "hover:border-primary"}`
            : isCorrect
              ? "border-green-600 bg-green-50 text-green-900"
              : checked
                ? "border-red-600 bg-red-50 text-red-900"
                : "border-border bg-surface text-slate-700";
          return (
            <label
              key={option.option_id}
              className={`flex min-h-12 items-center gap-3 rounded-xl border p-3 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 ${tone} ${
                readOnly ? "" : disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
              }`}
            >
              <input
                type="radio"
                name={question.question_id}
                className="h-[18px] w-[18px] shrink-0 accent-primary"
                checked={checked}
                disabled={readOnly || disabled}
                onChange={() => onSelect?.(option.option_id)}
              />
              <span className="min-w-0 flex-1">
                ({optionLabel(option.option_label, index)}) {!hideText && option.option_text}
                {revealed && showVi && option.option_text_vi && (
                  <span className="mt-0.5 block text-slate-600">{option.option_text_vi}</span>
                )}
              </span>
              {revealed && (isCorrect || checked) && (
                <span className="shrink-0 text-sm font-semibold">{isCorrect ? "Đáp án đúng" : "Bạn chọn"}</span>
              )}
            </label>
          );
        })}
      </div>

      {revealed && explanation && (
        <div className="rounded-xl bg-primary-light p-4 text-slate-900">
          <p className="mb-1 text-sm font-semibold text-primary-hover">Lời giải</p>
          <RichText html={explanation} />
        </div>
      )}
      {revealed && question.skill_name && (
        <p className="text-sm text-slate-600">Dạng câu: {question.skill_name}</p>
      )}

      {tools}
    </section>
  );
}
