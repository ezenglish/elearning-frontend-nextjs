"use client";

import { useEffect, useRef } from "react";
import { Copy, Plus, Trash2, X } from "lucide-react";
import Field from "@/components/ui/field";
import { missingInDraft, type QuestionDraft, type ToeicPart } from "@/lib/homework";

const MAX_OPTIONS = 6;

export const isValidScore = (score: string) => {
  const value = Number(score.replace(",", "."));
  return score.trim() !== "" && Number.isFinite(value) && value >= 0 && value <= 999;
};

export default function QuestionForm({
  no,
  kind,
  draft,
  onChange,
  onCopy,
  onDelete,
}: {
  no: number;
  kind: ToeicPart;
  draft: QuestionDraft;
  onChange: (draft: QuestionDraft) => void;
  onCopy: () => void;
  onDelete: () => void;
}) {
  const missing = missingInDraft(draft, kind);
  const last = draft.options.length - 1;
  const textRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    // Not on touch screens: the keyboard would cover half of the page.
    if (window.matchMedia("(pointer: fine)").matches) textRef.current?.focus();
  }, []);
  const setOption = (index: number, text: string) =>
    onChange({
      ...draft,
      options: draft.options.map((option, i) => (i === index ? { ...option, text } : option)),
    });

  return (
    <section aria-label={`Câu ${no}`} className="soft-card space-y-5 p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5">
          <h2 className="text-lg font-bold text-slate-900">Câu {no}</h2>
          <span
            className={`ui-badge !whitespace-normal ${
              missing.length ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"
            }`}
          >
            {missing.length ? missing.join(". ") : "Đã xong"}
          </span>
        </div>
        <div className="flex shrink-0">
          <button type="button" onClick={onCopy} aria-label={`Nhân bản câu ${no}`} title="Nhân bản câu" className="ui-btn ui-btn-ghost ui-btn-icon">
            <Copy className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={onDelete} aria-label={`Xóa câu ${no}`} title="Xóa câu" className="ui-btn ui-btn-ghost ui-btn-icon">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Field
        label="Nội dung câu hỏi"
        optional={kind.audioOnly}
        hint={kind.audioOnly ? "Phần này học viên chỉ nghe, có thể để trống nội dung và đáp án." : undefined}
      >
        <textarea
          className="ui-field min-h-24"
          value={draft.text}
          ref={textRef}
          onChange={(event) => onChange({ ...draft, text: event.target.value })}
        />
      </Field>

      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">Đáp án</legend>
        <p className="mb-2.5 text-sm text-slate-600">Bấm vào vòng tròn để chọn đáp án đúng.</p>
        <div className="space-y-2.5">
          {draft.options.map((option, index) => {
            const correct = option.label === draft.correct;
            return (
              <div
                key={option.label}
                className={`flex items-center gap-1 rounded-xl border pr-2 focus-within:border-primary ${
                  correct
                    ? "border-[#15803D] bg-green-50"
                    : option.text.trim()
                      ? "border-border bg-white"
                      : "border-dashed border-slate-400 bg-white"
                }`}
              >
                <label className="flex h-12 shrink-0 cursor-pointer items-center gap-3 pl-4 pr-2 font-semibold text-slate-900">
                  <input
                    type="radio"
                    name="correct-option"
                    checked={correct}
                    onChange={() => onChange({ ...draft, correct: option.label })}
                    aria-label={`Đáp án ${option.label} là đáp án đúng`}
                    className="h-5 w-5 cursor-pointer accent-[#15803D]"
                  />
                  <span className="w-4" aria-hidden="true">{option.label}</span>
                </label>
                <textarea
                  rows={1}
                  aria-label={`Nội dung đáp án ${option.label}`}
                  placeholder={`Nhập đáp án ${option.label}`}
                  value={option.text}
                  onChange={(event) => setOption(index, event.target.value)}
                  className="field-sizing-content min-w-0 flex-1 resize-none bg-transparent py-3 text-base text-slate-900 outline-none placeholder:text-slate-500"
                />
                {correct ? (
                  <span className="hidden shrink-0 px-2 text-sm font-semibold text-green-800 sm:block">Đáp án đúng</span>
                ) : null}
                {index === last && draft.options.length > 2 ? (
                  <button
                    type="button"
                    aria-label={`Bỏ đáp án ${option.label}`}
                    title={`Bỏ đáp án ${option.label}`}
                    onClick={() =>
                      onChange({
                        ...draft,
                        options: draft.options.slice(0, -1),
                        correct: correct ? null : draft.correct,
                      })
                    }
                    className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
        {draft.options.length < MAX_OPTIONS ? (
          <button
            type="button"
            className="ui-btn ui-btn-ghost ui-btn-sm mt-2"
            onClick={() =>
              onChange({
                ...draft,
                options: [
                  ...draft.options,
                  { label: String.fromCharCode(draft.options[last].label.charCodeAt(0) + 1), text: "" },
                ],
              })
            }
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Thêm đáp án
          </button>
        ) : null}
      </fieldset>

      <Field label="Lời giải" optional>
        <textarea
          className="ui-field min-h-24"
          value={draft.explanation}
          placeholder="Học viên đọc lời giải sau khi nộp bài"
          onChange={(event) => onChange({ ...draft, explanation: event.target.value })}
        />
      </Field>
      <Field label="Điểm" className="w-36" error={isValidScore(draft.score) ? "" : "Nhập số từ 0 đến 999."}>
        <input
          className="ui-field h-12"
          inputMode="decimal"
          value={draft.score}
          onChange={(event) => onChange({ ...draft, score: event.target.value })}
        />
      </Field>
    </section>
  );
}
