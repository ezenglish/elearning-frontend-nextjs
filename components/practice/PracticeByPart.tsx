"use client";

import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import { Button } from "@/components/ui/button";
import { TOEIC_PARTS } from "@/constants/exam-duration";
import { useOpenAttempt } from "@/hooks/practice/useOpenAttempt";
import type { ExamBookWithTests } from "@/types/practice";

const PART_NAMES: Record<number, string> = {
  1: "Mô tả tranh",
  2: "Hỏi và đáp",
  3: "Hội thoại",
  4: "Bài nói ngắn",
  5: "Hoàn thành câu",
  6: "Hoàn thành đoạn văn",
  7: "Đọc hiểu",
};

/** Choose a part first, then a test: opens an untimed practice of that part only. */
export function PracticeByPart({ books }: { books: ExamBookWithTests[] }) {
  const [partNo, setPartNo] = useState(5);
  const { open, opening } = useOpenAttempt();
  const tests = books.flatMap((book) =>
    book.tests.filter((test) => test.totalQuestions > 0).map((test) => ({ ...test, book }))
  );

  return (
    <div className="space-y-6">
      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">1. Chọn Part</h2>
        <div role="group" aria-label="Chọn Part" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {TOEIC_PARTS.map((part) => (
            <button
              key={part.id}
              type="button"
              aria-pressed={partNo === part.id}
              onClick={() => setPartNo(part.id)}
              className={`rounded-xl border bg-surface p-4 text-left ${
                partNo === part.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary"
              }`}
            >
              <span className="block font-bold text-slate-900">Part {part.id}</span>
              <span className="block text-sm text-slate-600">{PART_NAMES[part.id]}</span>
              <span className="mt-1 block text-sm text-slate-600">{part.count} câu mỗi đề</span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">2. Chọn đề để luyện Part {partNo}</h2>
        {tests.length === 0 ? (
          <DataState loading={false} error="" empty="Chưa có đề nào có câu hỏi." />
        ) : (
          <ul className="soft-card divide-y divide-border px-4 sm:px-5">
            {tests.map((test) => {
              const resumable = test.activeAttempts?.some(
                (attempt) =>
                  attempt.mode === "practice" &&
                  attempt.selectedParts.length === 1 &&
                  attempt.selectedParts[0] === partNo
              );
              return (
                <li key={test.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{test.title || `Test ${test.testNo}`}</p>
                    <p className="text-sm text-slate-600">{test.book.title}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="h-11"
                    disabled={opening}
                    onClick={() =>
                      open({ bookId: test.book.id, testId: test.id }, { mode: "practice", selectedParts: [partNo] })
                    }
                  >
                    {resumable ? "Làm tiếp" : "Luyện"} Part {partNo}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
