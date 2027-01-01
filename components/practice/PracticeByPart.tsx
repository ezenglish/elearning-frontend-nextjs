"use client";

import { useState } from "react";
import DataState from "@/components/dashboard/DataState";
import { Button } from "@/components/ui/button";
import { TOEIC_PARTS } from "@/constants/exam-duration";
import { partTone } from "@/constants/tones";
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
        <h2 className="mb-3 text-lg font-bold text-slate-900">Chọn Part</h2>
        <div role="group" aria-label="Chọn Part" className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {TOEIC_PARTS.map((part) => (
            <button
              key={part.id}
              type="button"
              data-tone={partTone(part.id)}
              aria-pressed={partNo === part.id}
              onClick={() => setPartNo(part.id)}
              className={`focus-ring flex items-center gap-3 rounded-2xl border p-3.5 text-left sm:p-4 ${
                partNo === part.id ? "border-primary bg-primary-light" : "border-border bg-surface hover:border-primary"
              }`}
            >
              <span
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold max-[400px]:hidden ${
                  partNo === part.id ? "bg-tone text-white" : "bg-tone-soft text-tone"
                }`}
              >
                {part.id}
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 font-semibold text-slate-900">
                  <span aria-hidden="true" className="hidden h-2.5 w-2.5 rounded-full bg-tone-strong max-[400px]:block" />
                  Part {part.id}
                </span>
                <span className="block text-sm text-slate-600">
                  {PART_NAMES[part.id]}, {part.count} câu
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="soft-card p-5 sm:p-6">
        <h2 className="mb-1 text-lg font-bold text-slate-900">Chọn đề để luyện Part {partNo}</h2>
        {tests.length === 0 ? (
          <DataState loading={false} error="" empty="Chưa có đề nào có câu hỏi." />
        ) : (
          <ul className="divide-y divide-border">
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
                    <p className="text-sm text-slate-600">{test.book.title}, không giới hạn thời gian</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label={`${resumable ? "Làm tiếp" : "Luyện"} Part ${partNo}, ${test.title || `Test ${test.testNo}`}`}
                    disabled={opening}
                    onClick={() =>
                      open({ bookId: test.book.id, testId: test.id }, { mode: "practice", selectedParts: [partNo] })
                    }
                  >
                    {resumable ? "Làm tiếp" : "Luyện"}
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
