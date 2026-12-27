"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";

interface ExamHeaderProps {
  title: string;
  attemptType: "official" | "practice";
  attemptNo: number;
  startedAtMs: number;
  timeLimitMinutes?: number;
  answeredCount: number;
  totalCount: number;
  isSubmitted: boolean;
  onSubmit: () => void;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(Math.abs(seconds) / 60);
  const s = Math.abs(seconds) % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export default function ExamHeader({
  title,
  attemptType,
  attemptNo,
  startedAtMs,
  timeLimitMinutes,
  answeredCount,
  totalCount,
  isSubmitted,
  onSubmit,
}: ExamHeaderProps) {
  const [elapsed, setElapsed] = useState(0);
  const rafRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isSubmitted) return;
    rafRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAtMs) / 1000));
    }, 1000);
    return () => {
      if (rafRef.current) clearInterval(rafRef.current);
    };
  }, [startedAtMs, isSubmitted]);

  const timeLimitSecs = timeLimitMinutes ? timeLimitMinutes * 60 : null;
  const remaining = timeLimitSecs != null ? timeLimitSecs - elapsed : null;
  const isOverTime = remaining != null && remaining < 0;
  const isWarning = remaining != null && remaining <= 300 && remaining >= 0;

  const displayTime =
    remaining != null
      ? (isOverTime ? "+" : "") + formatDuration(remaining)
      : formatDuration(elapsed);

  const timerColor = isOverTime
    ? "text-red-700"
    : isWarning
    ? "text-amber-800"
    : "text-slate-700";

  const progressPercent = totalCount > 0 ? (answeredCount / totalCount) * 100 : 0;

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-3 sm:gap-6 sm:px-6">
        <Link
          href="/dashboard/student/my-courses"
          aria-label="Về lớp học của tôi"
          className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>

        {/* Left: title + badge */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
              {title}
            </h1>
            {attemptType === "official" ? (
              <span className="ui-badge ui-badge-default hidden shrink-0 sm:inline-flex">
                Chính thức
              </span>
            ) : (
              <span className="ui-badge ui-badge-secondary hidden shrink-0 sm:inline-flex">
                Luyện tập lần {attemptNo}
              </span>
            )}
          </div>
          {/* Progress bar */}
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-2 w-full rounded-full bg-slate-100">
              <div
                className="h-2 rounded-full bg-primary transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="shrink-0 text-xs text-slate-500">
              {answeredCount}/{totalCount}
            </span>
          </div>
        </div>

        {/* Center: Timer */}
        <div className="flex shrink-0 flex-col items-center">
          <div className={`flex items-center gap-1.5 text-lg sm:text-xl font-bold tabular-nums transition-colors ${timerColor}`}>
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitted ? formatDuration(elapsed) : displayTime}</span>
          </div>
          <span className="mt-0.5 text-xs text-slate-500">
            {timeLimitSecs != null ? "Còn lại" : "Thời gian"}
          </span>
        </div>

        {/* Right: Submit button */}
        {!isSubmitted && (
          <button
            type="button"
            onClick={onSubmit}
            className="ui-btn ui-btn-primary h-11"
          >
            Nộp bài
          </button>
        )}

        {isSubmitted && (
          <span className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Đã nộp
          </span>
        )}
      </div>
    </header>
  );
}
