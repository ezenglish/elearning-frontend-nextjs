"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import { TestItem } from "@/components/practice/TestItem";
import { Badge } from "@/components/ui/badge";
import type { Tone } from "@/constants/tones";
import type { ExamBookWithTests } from "@/types/practice";

interface CollapsibleBookCardProps {
  book: ExamBookWithTests;
  defaultExpanded?: boolean;
  /** Colour of the cover. */
  tone?: Tone;
}

export function CollapsibleBookCard({ book, defaultExpanded = false, tone = "blue" }: CollapsibleBookCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className="soft-card overflow-hidden">
      {/* Header - Clickable */}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
        className="focus-ring flex w-full items-center justify-between gap-4 rounded-2xl p-5 text-left hover:bg-slate-50 sm:px-6"
      >
        <span
          data-tone={tone}
          aria-hidden="true"
          className="flex h-12 w-10 shrink-0 items-center justify-center rounded-md bg-tone-strong text-white"
        >
          <BookOpen className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold text-slate-900">{book.title}</span>
          {book.publisher ? <span className="block text-sm text-slate-600">{book.publisher}</span> : null}
        </span>
        <span className="flex shrink-0 items-center gap-2 text-slate-600">
          <Badge variant="secondary">{book.totalTests} đề</Badge>
          {isExpanded ? (
            <ChevronDown className="h-5 w-5" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          )}
        </span>
      </button>

      {/* Content - Tests List */}
      {isExpanded && (
        <div className="divide-y divide-border px-5 pb-2 sm:px-6">
          {book.tests.length === 0 ? (
            <p className="py-6 text-slate-600">Bộ đề này chưa có bài test nào.</p>
          ) : (
            book.tests.map((test) => <TestItem key={test.id} test={test} bookId={book.id} />)
          )}
        </div>
      )}
    </div>
  );
}
