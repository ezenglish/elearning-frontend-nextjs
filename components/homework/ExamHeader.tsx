"use client";

import { useEffect, useRef, useState } from "react";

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
    ? "text-red-500"
    : isWarning
    ? "text-amber-500"
    : "text-slate-700";

  const progressPercent = totalCount > 0 ? (answeredCount / totalCount) * 100 : 0;

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        {/* Left: title + badge */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
              {title}
            </h1>
            {attemptType === "official" ? (
              <span className="shrink-0 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-200">
                Chính thức
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-700 ring-1 ring-purple-200">
                Luyện tập #{attemptNo}
              </span>
            )}
          </div>
          {/* Progress bar */}
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500"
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
          <div className={`flex items-center gap-1.5 font-mono text-xl font-bold tabular-nums transition-colors ${timerColor}`}>
            {isOverTime && (
              <svg className="h-4 w-4 animate-pulse" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm.5 5v6l4.5 2.67-.75 1.23L11 13.5V7h1.5z" />
              </svg>
            )}
            {!isOverTime && timeLimitSecs != null && (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            {timeLimitSecs == null && (
              <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
            <span>{isSubmitted ? formatDuration(elapsed) : displayTime}</span>
          </div>
          <span className="mt-0.5 text-[10px] text-slate-400">
            {timeLimitSecs != null ? "Còn lại" : "Thời gian"}
          </span>
        </div>

        {/* Right: Submit button */}
        {!isSubmitted && (
          <button
            type="button"
            onClick={onSubmit}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-500/30 transition hover:bg-blue-700 active:scale-95"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="hidden sm:inline">Nộp bài</span>
          </button>
        )}

        {isSubmitted && (
          <span className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Đã nộp
          </span>
        )}
      </div>
    </header>
  );
}
