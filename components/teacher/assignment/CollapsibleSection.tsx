"use client";

import type { ReactNode } from "react";

type CollapsibleSectionProps = {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  level?: 0 | 1 | 2 | 3 | 4;
  expanded: boolean;
  onToggle: () => void;
  actions?: ReactNode;
  children?: ReactNode;
  loading?: boolean;
  emptyMessage?: string;
  isEmpty?: boolean;
};

const LEVEL_PADDING: Record<number, string> = {
  0: "pl-0",
  1: "pl-4 sm:pl-6",
  2: "pl-4 sm:pl-8",
  3: "pl-4 sm:pl-10",
  4: "pl-4 sm:pl-12",
};

const LEVEL_BORDER: Record<number, string> = {
  0: "border-slate-200",
  1: "border-blue-100",
  2: "border-violet-100",
  3: "border-emerald-100",
  4: "border-amber-100",
};

const LEVEL_BG: Record<number, string> = {
  0: "bg-white",
  1: "bg-slate-50/80",
  2: "bg-white",
  3: "bg-slate-50/60",
  4: "bg-white",
};

export default function CollapsibleSection({
  title,
  subtitle,
  badge,
  level = 0,
  expanded,
  onToggle,
  actions,
  children,
  loading,
  emptyMessage,
  isEmpty,
}: CollapsibleSectionProps) {
  return (
    <div
      className={`rounded-xl border ${LEVEL_BORDER[level]} ${LEVEL_BG[level]} ${level > 0 ? LEVEL_PADDING[level] : ""}`}
    >
      <div className="flex items-start gap-2 p-3 sm:p-4">
        <button
          type="button"
          onClick={onToggle}
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-400 hover:text-blue-600"
          aria-expanded={expanded}
        >
          <svg
            className={`h-4 w-4 transition-transform ${expanded ? "rotate-90" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onToggle}
              className="text-left text-sm font-semibold text-slate-900 hover:text-blue-700"
            >
              {title}
            </button>
            {badge}
          </div>
          {subtitle ? <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p> : null}
        </div>

        {actions ? <div className="flex shrink-0 flex-wrap gap-1.5">{actions}</div> : null}
      </div>

      {expanded ? (
        <div className="border-t border-slate-100 px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
          {loading ? (
            <div className="space-y-2 py-2">
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
              <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
            </div>
          ) : isEmpty ? (
            <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">
              {emptyMessage ?? "Chưa có dữ liệu."}
            </p>
          ) : (
            children
          )}
        </div>
      ) : null}
    </div>
  );
}
