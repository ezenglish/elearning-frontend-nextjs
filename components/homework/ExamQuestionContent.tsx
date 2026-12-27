"use client";

import { useRef, useState } from "react";
import { Check, Pause, Play, X } from "lucide-react";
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
        aria-label={playing ? "Tạm dừng" : "Phát âm thanh"}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white hover:bg-blue-700"
      >
        {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
      </button>
      <div className="flex-1">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-blue-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-1 text-xs text-slate-500">Audio đính kèm</p>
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
      "w-full flex items-start gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ";

    if (showResult) {
      const isCorrect = opt.id === correctOptionId;
      const isSelected = opt.id === selectedOptionId;

      if (isCorrect) {
        return base + "border-emerald-400 bg-emerald-50 text-emerald-800 font-semibold";
      }
      if (isSelected && !isCorrect) {
        return base + "border-red-400 bg-red-50 text-red-700";
      }
      return base + "border-slate-200 bg-slate-50 text-slate-600";
    }

    const isSelected = opt.id === selectedOptionId;
    if (isSelected) {
      return base + "border-blue-500 bg-blue-50 text-blue-900 font-semibold";
    }
    return (
      base +
      "border-slate-300 bg-white text-slate-900 hover:border-primary cursor-pointer"
    );
  }

  return (
    <div className="space-y-5">
      {/* Part header */}
      {question.partTitle && (
        <h2 className="font-bold text-slate-900">
          {question.partNo == null || question.partTitle === `Part ${question.partNo}`
            ? question.partTitle
            : `Part ${question.partNo}: ${question.partTitle}`}
        </h2>
      )}

      {/* Group media */}
      {(question.groupAudioUrl || question.groupImageUrl || question.groupInstructions) && (
        <div className="rounded-2xl border border-border bg-white p-4 space-y-3">
          {question.groupInstructions && (
            <p className="whitespace-pre-line leading-relaxed text-slate-800">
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
      <div className="soft-card p-4 sm:p-5">
        <div className="mb-4 flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
            {question.questionNo}
          </span>
          <p className="whitespace-pre-line pt-1 font-medium leading-relaxed text-slate-900">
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
                <Check className="ml-auto h-5 w-5 shrink-0" aria-label="Đáp án đúng" />
              )}
              {showResult && opt.id === selectedOptionId && opt.id !== correctOptionId && (
                <X className="ml-auto h-5 w-5 shrink-0" aria-label="Bạn chọn sai" />
              )}
            </button>
          ))}
        </div>

        {/* Explanation (shown after submit) */}
        {showResult && question.explanation && (
          <div className="mt-4 rounded-xl border border-blue-100 bg-primary-light px-4 py-3">
            <p className="mb-1 text-sm font-bold text-slate-900">
              Giải thích
            </p>
            <p className="leading-relaxed text-slate-800">{question.explanation}</p>
          </div>
        )}
      </div>
    </div>
  );
}
