"use client";

import { AudioPlayer } from "@/components/exam-room/AudioPlayer";

export interface ExamOption {
  id: string;       // option_id (UUID)
  label: string;    // A, B, C, D
  text: string;
}

export interface ExamQuestion {
  id: string;             // question_id (UUID)
  questionNo: number;     // display number, e.g. 101
  text: string;
  options: ExamOption[];
  partNo?: number;
  partTitle?: string;
  groupInstructions?: string;
  groupAudioUrl?: string;
  groupImageUrl?: string;
  explanation?: string | null;
}

interface ExamQuestionContentProps {
  question: ExamQuestion;
  selectedOptionId: string | null;
  showResult: boolean;
  correctOptionId?: string;
  onSelect: (optionId: string) => void;
  /** The page already shows the recording, picture and text somewhere else. */
  hideContext?: boolean;
}

/** Part name, recording, picture and text shared by the questions of a group. */
export function ExamQuestionContext({ question }: { question: ExamQuestion }) {
  const { partTitle, groupInstructions, groupAudioUrl, groupImageUrl } = question;
  return (
    <div className="space-y-4">
      {partTitle ? <h2 className="text-lg font-bold text-slate-900">{partTitle}</h2> : null}
      {groupAudioUrl ? <AudioPlayer key={groupAudioUrl} src={groupAudioUrl} /> : null}
      {groupImageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={groupImageUrl}
          alt="Hình ảnh đề bài"
          className="max-h-96 w-full bg-white object-contain"
        />
      ) : null}
      {groupInstructions ? (
        <p className="exam-paper whitespace-pre-line border border-slate-900 bg-white p-4 sm:p-6">{groupInstructions}</p>
      ) : null}
    </div>
  );
}

export default function ExamQuestionContent({
  question,
  selectedOptionId,
  showResult,
  correctOptionId,
  onSelect,
  hideContext = false,
}: ExamQuestionContentProps) {
  const isDisabled = showResult;

  function getOptionStyle(opt: ExamOption): string {
    const base =
      "focus-ring flex min-h-11 w-full items-center gap-3 rounded-lg border px-2.5 py-1.5 text-left transition-colors ";

    if (showResult) {
      const isCorrect = opt.id === correctOptionId;
      const isSelected = opt.id === selectedOptionId;

      if (isCorrect) {
        return base + "border-emerald-700 bg-emerald-50";
      }
      if (isSelected && !isCorrect) {
        return base + "border-red-700 bg-red-50";
      }
      return base + "border-transparent";
    }

    const isSelected = opt.id === selectedOptionId;
    if (isSelected) {
      return base + "border-primary bg-primary-light";
    }
    return (
      base +
      "border-transparent hover:bg-slate-100"
    );
  }

  return (
    <div className="space-y-5">
      {hideContext ? null : <ExamQuestionContext question={question} />}

      <section className="soft-card p-5 sm:p-6" aria-label={`Câu ${question.questionNo}`}>
        <p className="exam-paper mb-3 flex gap-2">
          <strong>{question.questionNo}.</strong>
          <span className="min-w-0 whitespace-pre-line">{question.text}</span>
        </p>

        <div className="space-y-1.5">
          {question.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isDisabled}
              aria-pressed={opt.id === selectedOptionId}
              onClick={() => !isDisabled && onSelect(opt.id)}
              className={getOptionStyle(opt)}
            >
              <span
                aria-hidden="true"
                className={`h-5 w-5 shrink-0 rounded-full ${
                  showResult && opt.id === correctOptionId
                    ? "border-[6px] border-emerald-700"
                    : opt.id === selectedOptionId
                      ? `border-[6px] ${showResult ? "border-red-700" : "border-primary"}`
                      : "border-2 border-slate-400"
                }`}
              />
              <span className="exam-paper min-w-0 flex-1 break-words">
                ({opt.label}) {opt.text}
              </span>
              {showResult && opt.id === correctOptionId ? (
                <span className="shrink-0 text-sm font-semibold text-emerald-700">Đáp án đúng</span>
              ) : null}
              {showResult && opt.id === selectedOptionId && opt.id !== correctOptionId ? (
                <span className="shrink-0 text-sm font-semibold text-red-700">Bạn chọn</span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Explanation (shown after submit) */}
        {showResult && question.explanation && (
          <div className="mt-4 rounded-xl bg-primary-light p-4">
            <p className="mb-1 text-sm font-semibold text-primary-hover">
              Lời giải
            </p>
            <p className="leading-relaxed text-slate-800">{question.explanation}</p>
          </div>
        )}
      </section>
    </div>
  );
}
