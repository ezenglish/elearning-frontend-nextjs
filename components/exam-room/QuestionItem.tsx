"use client";

import { Flag, TextSearch } from "lucide-react";
import { Explanation } from "./Explanation";
import { readQuotes } from "@/lib/evidence";
import { correctOptionId, isTextHidden, optionLabel, visibleOptions } from "@/lib/exam-room";
import { LOOKUP_CLICK, LOOKUP_SELECT, offersTranslation } from "@/lib/picked-word";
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
  /** The question whose proof is shown. */
  isCurrent?: boolean;
  flagged?: boolean;
  onFlag?: (flagged: boolean) => void;
  /** Say "Bỏ qua" when nothing was chosen; only makes sense for a finished test. */
  showSkipped?: boolean;
  /** Show in the passage or the transcript what the explanation quotes. */
  onShowEvidence?: () => void;
  /** It is shown now because the student asked about this question; the button then hides it. */
  evidenceShown?: boolean;
  /** Save and note buttons beside the proof button, not used in a mock exam. */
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
  flagged = false,
  onFlag,
  showSkipped = false,
  onShowEvidence,
  evidenceShown = false,
  tools,
}: QuestionItemProps) {
  const correctId = correctOptionId(question);
  const hideText = isTextHidden(partNo) && !revealed;
  const status = STATUS[!selectedId ? "skipped" : selectedId === correctId ? "correct" : "wrong"];
  const explanation = (showVi && question.explanation_vi) || question.explanation || question.explanation_vi;
  // Part 1, 2 and 5 have no text besides the question itself.
  const canShowEvidence =
    revealed && onShowEvidence && [3, 4, 6, 7].includes(partNo) && readQuotes(question.explanation).sentences.length > 0;
  const hasSolution = revealed && Boolean(explanation || question.skill_name);
  const readOnly = !onSelect || revealed;

  return (
    <section
      aria-label={`Câu ${question.question_no}`}
      className={`@container space-y-3 border-l-2 bg-surface py-2 pl-3 sm:pl-4 ${
        isCurrent ? "border-primary" : "border-transparent"
      }`}
    >
      <div>
        <div className="float-right -mt-1 mb-1 ml-2 flex items-center gap-2">
          {onFlag && (
            <button
              type="button"
              aria-pressed={flagged}
              onClick={() => onFlag(!flagged)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-sm font-semibold ${
                flagged ? "border-amber-400 bg-amber-50 text-amber-900" : "border-border bg-surface text-slate-700"
              }`}
            >
              <Flag className={`h-4 w-4 ${flagged ? "fill-current" : ""}`} aria-hidden="true" />
              {flagged ? "Đã gắn cờ" : "Gắn cờ"}
            </button>
          )}
          {revealed && (selectedId || showSkipped) && (
            <span className={`rounded-md border px-2 py-0.5 text-sm font-semibold ${status.className}`}>
              {status.label}
            </span>
          )}
        </div>
        <p
          {...LOOKUP_CLICK}
          ref={offersTranslation(question.question_text, question.question_text_vi, Boolean(revealed))}
          className="exam-paper"
        >
          <strong>{question.question_no}.</strong>
          {!hideText && ` ${question.question_text}`}
        </p>
        {revealed && showVi && question.question_text_vi && (
          <p className="exam-text mt-1 text-slate-600">{question.question_text_vi}</p>
        )}
      </div>

      <div className="clear-both space-y-1.5">
        {visibleOptions(partNo, question.options).map((option, index) => {
          const checked = selectedId === option.option_id;
          const isCorrect = option.option_id === correctId;
          const tone = !revealed
            ? checked
              ? "border-primary bg-primary-light"
              : `border-transparent ${readOnly ? "" : "hover:bg-slate-100"}`
            : isCorrect
              ? "border-green-600 bg-green-50 text-green-900"
              : checked
                ? "border-red-600 bg-red-50 text-red-900"
                : "border-transparent";
          return (
            <label
              key={option.option_id}
              className={`flex min-h-11 items-center gap-3 rounded-lg border px-2.5 py-1.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 ${tone} ${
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
                // Space runs the audio, so Enter chooses.
                onKeyDown={(event) => event.key === "Enter" && onSelect?.(option.option_id)}
              />
              <span className="exam-text min-w-0 flex-1">
                <span
                  {...(readOnly ? LOOKUP_CLICK : LOOKUP_SELECT)}
                  ref={offersTranslation(option.option_text, option.option_text_vi, Boolean(revealed))}
                  className="exam-paper"
                >
                  ({optionLabel(option.option_label, index)}) {!hideText && option.option_text}
                </span>
                {revealed && showVi && option.option_text_vi && (
                  <span className="exam-text mt-0.5 block text-slate-600">{option.option_text_vi}</span>
                )}
              </span>
              {revealed && (isCorrect || checked) && (
                <span className="shrink-0 text-sm font-semibold">{isCorrect ? "Đáp án đúng" : "Bạn chọn"}</span>
              )}
            </label>
          );
        })}
      </div>

      {hasSolution ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-2">
            <h3 className="mr-auto text-base font-bold text-slate-900 @max-sm:w-full">Lời giải</h3>
            {canShowEvidence && (
              <button
                type="button"
                aria-pressed={evidenceShown}
                onClick={onShowEvidence}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-primary px-3 text-sm font-semibold @max-sm:px-2 text-primary-hover ${
                  evidenceShown ? "bg-primary-light" : "bg-surface hover:bg-slate-50"
                }`}
              >
                <TextSearch className="h-4 w-4 shrink-0 @max-sm:hidden" aria-hidden="true" />
                {evidenceShown ? "Ẩn" : "Xem"} dẫn chứng trong {partNo < 5 ? "lời thoại" : "bài đọc"}
              </button>
            )}
            {tools}
          </div>
          {question.skill_name && (
            <p className="mb-3 text-sm text-slate-700">
              Dạng câu: <strong className="font-semibold">{question.skill_name}</strong>
            </p>
          )}
          {explanation && <Explanation text={explanation} />}
        </div>
      ) : (
        tools && <div className="flex flex-wrap items-center justify-end gap-2">{tools}</div>
      )}
    </section>
  );
}
