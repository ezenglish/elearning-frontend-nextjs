"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

/** Splits a loaded list into pages. The page falls back when a filter shortens the list. */
export function usePages<T>(items: T[], size = 20) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(page, pageCount);
  return { shown: items.slice((current - 1) * size, current * size), page: current, pageCount, setPage };
}

export default function Pager({
  total,
  noun,
  page,
  pageCount,
  setPage,
}: {
  total: number;
  /** What is counted, e.g. "học viên". */
  noun: string;
  page: number;
  pageCount: number;
  setPage: (page: number) => void;
}) {
  const button = "ui-btn ui-btn-outline ui-btn-icon";
  return (
    <div className="mt-4 flex items-center justify-between gap-4">
      <p className="text-sm text-slate-600">
        {total} {noun}
        {pageCount > 1 ? `, trang ${page}/${pageCount}` : ""}
      </p>
      {pageCount > 1 ? (
        <div className="flex gap-2">
          <button type="button" aria-label="Trang trước" disabled={page === 1} onClick={() => setPage(page - 1)} className={button}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Trang sau" disabled={page === pageCount} onClick={() => setPage(page + 1)} className={button}>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
