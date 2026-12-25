"use client";

import { useRef, useState } from "react";
import { notify } from "@/lib/notify";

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
}

function AudioPlayer({ url }: { url: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  function toggle() {
    const a = audioRef.current;
    if (!a) return;
    if (playing) {
      a.pause();
    } else {
      a.play().catch(() => notify.error("Không thể phát âm thanh. Vui lòng thử lại."));
    }
    setPlaying(!playing);
  }

  function handleTimeUpdate() {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    setProgress((a.currentTime / a.duration) * 100);
  }

  function handleEnded() {
    setPlaying(false);
    setProgress(0);
  }

  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audioRef}
        src={url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        preload="metadata"
      />
      <button
        type="button"
        onClick={toggle}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm transition hover:bg-blue-700 active:scale-90"
      >
        {playing ? (
          <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
          </svg>
        ) : (
          <svg className="h-4 w-4 translate-x-px" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        )}
      </button>
      <div className="flex-1">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-1 text-[11px] text-slate-500">Audio đính kèm</p>
      </div>
    </div>
  );
}

export default function ExamQuestionContent({
  question,
  selectedOptionId,
  showResult,
  correctOptionId,
  onSelect,
}: ExamQuestionContentProps) {
  const isDisabled = showResult;

  function getOptionStyle(opt: ExamOption): string {
    const base =
      "w-full flex items-start gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-all duration-150 ";

    if (showResult) {
      const isCorrect = opt.id === correctOptionId;
      const isSelected = opt.id === selectedOptionId;

      if (isCorrect) {
        return base + "border-emerald-400 bg-emerald-50 text-emerald-800 font-semibold";
      }
      if (isSelected && !isCorrect) {
        return base + "border-red-400 bg-red-50 text-red-700 line-through";
      }
      return base + "border-slate-200 bg-slate-50 text-slate-500 opacity-60";
    }

    const isSelected = opt.id === selectedOptionId;
    if (isSelected) {
      return base + "border-blue-500 bg-blue-50 text-blue-900 font-semibold shadow-sm shadow-blue-100";
    }
    return (
      base +
      "border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50/50 cursor-pointer"
    );
  }

  return (
    <div className="space-y-5">
      {/* Part header */}
      {question.partTitle && (
        <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-5 py-3 text-white">
          <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
            Part {question.partNo}
          </p>
          <p className="text-base font-bold">{question.partTitle}</p>
        </div>
      )}

      {/* Group media */}
      {(question.groupAudioUrl || question.groupImageUrl || question.groupInstructions) && (
        <div className="rounded-2xl border border-blue-100 bg-blue-50/40 p-4 space-y-3">
          {question.groupInstructions && (
            <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-line">
              {question.groupInstructions}
            </p>
          )}
          {question.groupAudioUrl && <AudioPlayer url={question.groupAudioUrl} />}
          {question.groupImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={question.groupImageUrl}
              alt="Hình ảnh đề bài"
              className="max-h-80 w-full rounded-xl object-contain border border-slate-200 bg-white"
            />
          )}
        </div>
      )}

      {/* Question */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
            {question.questionNo}
          </span>
          <p className="text-sm leading-relaxed text-slate-800 whitespace-pre-line font-medium pt-1">
            {question.text}
          </p>
        </div>

        <div className="space-y-2.5">
          {question.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={isDisabled}
              onClick={() => !isDisabled && onSelect(opt.id)}
              className={getOptionStyle(opt)}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-current bg-white/60 text-xs font-bold">
                {opt.label}
              </span>
              <span className="pt-px">{opt.text}</span>
              {/* Result icons */}
              {showResult && opt.id === correctOptionId && (
                <svg className="ml-auto h-4 w-4 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              )}
              {showResult && opt.id === selectedOptionId && opt.id !== correctOptionId && (
                <svg className="ml-auto h-4 w-4 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          ))}
        </div>

        {/* Explanation (shown after submit) */}
        {showResult && question.explanation && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-600 mb-1">
              Giải thích
            </p>
            <p className="text-sm leading-relaxed text-amber-800">{question.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
}
