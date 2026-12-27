"use client";

import { useState } from "react";
import { BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import { TestItem } from "@/components/practice/TestItem";
import { Badge } from "@/components/ui/badge";
import type { ExamBookWithTests } from "@/types/practice";

interface CollapsibleBookCardProps {
  book: ExamBookWithTests;
  defaultExpanded?: boolean;
}

export function CollapsibleBookCard({ book, defaultExpanded = false }: CollapsibleBookCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className="soft-card overflow-hidden">
      {/* Header - Clickable */}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50/50 transition-colors text-left"
      >
        <div className="flex items-center gap-4">
          <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-colors ${
            isExpanded 
              ? "bg-primary text-white" 
              : "bg-primary-light text-primary-hover"
          }`}>
            {isExpanded ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-800">{book.title}</h3>
            {book.publisher && (
              <p className="text-sm text-slate-500">{book.publisher}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge>
            {book.totalTests} đề
          </Badge>
        </div>
      </button>

      {/* Content - Tests List */}
      {isExpanded && (
        <div className="px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="space-y-3">
            {book.tests.length === 0 ? (
              <div className="text-center text-slate-500 py-8">
                <BookOpen className="h-10 w-10 mx-auto mb-3 text-gray-200" />
                <p>Bộ đề này chưa có bài test nào.</p>
              </div>
            ) : (
              book.tests.map((test) => (
                <TestItem key={test.id} test={test} bookId={book.id} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
