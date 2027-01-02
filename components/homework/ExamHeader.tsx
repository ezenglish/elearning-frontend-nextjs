"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Clock, LogOut } from "lucide-react";
import { formatClock } from "@/lib/exam-room";

interface ExamHeaderProps {
  title: string;
  subtitle: string;
  startedAtMs: number;
  answeredCount: number;
  totalCount: number;
  onSubmit: () => void;
  /** After submitting: the result takes the place of the clock and the submit button. */
  review?: { correct: number; score: number | null; onClose: () => void };
}

const plainButton =
  "inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-lg px-2 text-sm font-semibold hover:bg-white/15 focus-visible:outline-white sm:px-3";

export default function ExamHeader({
  title,
  subtitle,
  startedAtMs,
  answeredCount,
  totalCount,
  onSubmit,
  review,
}: ExamHeaderProps) {
  const [elapsed, setElapsed] = useState(0);
  const running = !review;

  useEffect(() => {
    if (!running) return;
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - startedAtMs) / 1000)));
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [startedAtMs, running]);

  return (
    <header className="sticky top-0 z-40 bg-blue-950 text-white">
      <div className="flex items-center gap-2 px-4 py-3 sm:gap-4 lg:px-8">
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-semibold">{title}</h1>
          <p className="truncate text-sm text-blue-100">{subtitle}</p>
        </div>
        <span className="hidden text-sm font-semibold tabular-nums sm:inline">
          {review ? `Đúng ${review.correct}/${totalCount}` : `Đã làm ${answeredCount}/${totalCount}`}
        </span>
        {review ? (
          <>
            {review.score !== null ? (
              <span className="rounded-lg bg-white/15 px-3.5 py-2 font-semibold tabular-nums">{review.score} điểm</span>
            ) : null}
            <button type="button" onClick={review.onClose} className="ui-btn ui-btn-sm bg-white text-slate-900 hover:bg-blue-50">
              Đóng
            </button>
          </>
        ) : (
          <>
            <span className="flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 font-semibold tabular-nums">
              <Clock className="h-4.5 w-4.5" aria-hidden="true" />
              <span className="sr-only">Thời gian đã làm</span>
              {formatClock(elapsed)}
            </span>
            <Link href="/dashboard/student/my-courses" aria-label="Thoát" className={plainButton}>
              <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
              <span className="hidden sm:inline">Thoát</span>
            </Link>
            <button type="button" onClick={onSubmit} className="ui-btn ui-btn-success ui-btn-sm">
              Nộp bài
            </button>
          </>
        )}
      </div>
    </header>
  );
}
