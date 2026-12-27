"use client";

import { ChevronRight } from "lucide-react";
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
  1: "border-border",
  2: "border-border",
  3: "border-border",
  4: "border-border",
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
      <div className="flex flex-wrap items-start gap-2 p-3 sm:flex-nowrap sm:p-4">
        <button
          type="button"
          onClick={onToggle}
          aria-label={`${expanded ? "Thu gọn" : "Mở rộng"} ${title}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-400 hover:text-blue-600"
          aria-expanded={expanded}
        >
          <ChevronRight className={`h-4 w-4 transition-transform ${expanded ? "rotate-90" : ""}`} aria-hidden="true" />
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
