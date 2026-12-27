"use client";

import { useState } from "react";
import type { FullExamScore } from "@/types/review";

const MAX = 990;
const GRID = [990, 750, 500, 250, 0];
const SHOWN = 20;

const shortDate = (value: string) =>
  new Date(value).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });

/** Total score of the latest full exams. The history list below holds the same numbers. */
export function ScoreChart({ scores }: { scores: FullExamScore[] }) {
  const [active, setActive] = useState<number | null>(null);
  const points = scores.slice(-SHOWN).map((item, index, list) => ({
    ...item,
    x: list.length === 1 ? 50 : 2 + (index / (list.length - 1)) * 96,
    y: 100 - (item.score / MAX) * 100,
  }));
  const last = points[points.length - 1];
  const shown = active === null ? null : points[active];

  return (
    <figure>
      <figcaption className="text-sm text-slate-600">
        Tổng điểm các bài thi thử đủ 7 part{scores.length > SHOWN ? `, ${SHOWN} bài gần nhất` : ""}
      </figcaption>
      <div className="mt-6 flex gap-3">
        <div className="relative h-48 w-8 shrink-0 text-right text-xs tabular-nums text-slate-600" aria-hidden="true">
          {GRID.map((value) => (
            <span
              key={value}
              className="absolute right-0 -translate-y-1/2"
              style={{ top: `${100 - (value / MAX) * 100}%` }}
            >
              {value}
            </span>
          ))}
        </div>
        <div className="relative h-48 min-w-0 flex-1" onPointerLeave={() => setActive(null)}>
          {GRID.map((value) => (
            <span
              key={value}
              className="absolute inset-x-0 border-t border-border"
              style={{ top: `${100 - (value / MAX) * 100}%` }}
              aria-hidden="true"
            />
          ))}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            aria-hidden="true"
          >
            <polyline
              points={points.map((point) => `${point.x},${point.y}`).join(" ")}
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="2"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {points.map((point, index) => (
            <button
              key={point.attempt_id}
              type="button"
              aria-label={`${shortDate(point.submitted_at)}: ${point.score} điểm`}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              onBlur={() => setActive(null)}
              className="absolute flex h-8 w-6 -translate-x-1/2 -translate-y-1/2 cursor-default items-center justify-center"
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
            >
              <span
                className={`rounded-full bg-primary ring-2 ring-surface ${active === index ? "h-3 w-3" : "h-2 w-2"}`}
              />
            </button>
          ))}
          {last && active === null && (
            <span
              className="pointer-events-none absolute -translate-x-full -translate-y-full pb-2 text-sm font-bold tabular-nums text-slate-900"
              style={{ left: `${Math.max(last.x, 8) + 1}%`, top: `${last.y}%` }}
            >
              {last.score}
            </span>
          )}
          {shown && (
            <div
              role="status"
              className="pointer-events-none absolute z-10 w-44 rounded-lg border border-border bg-surface p-2.5 text-sm shadow-lg"
              style={{
                left: `clamp(0px, calc(${shown.x}% - 5.5rem), calc(100% - 11rem))`,
                ...(shown.y > 50 ? { bottom: `calc(${100 - shown.y}% + 1rem)` } : { top: `calc(${shown.y}% + 1rem)` }),
              }}
            >
              <p className="font-bold text-slate-900">{shown.score} điểm</p>
              {shown.listening_score !== null && shown.reading_score !== null && (
                <p className="text-slate-600">
                  Nghe {shown.listening_score}, đọc {shown.reading_score}
                </p>
              )}
              <p className="truncate text-slate-600">{shown.test_title}</p>
              <p className="text-slate-600">{new Date(shown.submitted_at).toLocaleDateString("vi-VN")}</p>
            </div>
          )}
        </div>
      </div>
      <div className="ml-11 mt-2 flex justify-between text-xs tabular-nums text-slate-600" aria-hidden="true">
        <span>{points[0] && shortDate(points[0].submitted_at)}</span>
        <span>{points.length > 1 && shortDate(last.submitted_at)}</span>
      </div>
    </figure>
  );
}
