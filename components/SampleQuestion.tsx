"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";

const options = [
  { label: "A", text: "submit" },
  { label: "B", text: "submitted" },
  { label: "C", text: "submitting" },
  { label: "D", text: "submits" },
];
const correct = "B";

/** One real TOEIC Part 5 style question a visitor can answer before signing up. */
export default function SampleQuestion() {
  const [picked, setPicked] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-[var(--shadow-shell)]">
      <div className="flex items-center justify-between gap-3 bg-primary px-5 py-3.5 text-white">
        <p className="font-semibold">Thử một câu TOEIC Part 5</p>
        <p className="text-sm">Hoàn thành câu</p>
      </div>

      <div className="p-5 sm:p-6">
        <p id="sample-question" lang="en" className="text-lg font-medium leading-relaxed text-slate-900">
          Ms. Lopez _______ the quarterly report to the board yesterday.
        </p>

        <div role="group" aria-labelledby="sample-question" className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {options.map(({ label, text }) => {
            const isCorrect = picked !== null && label === correct;
            const isWrong = picked === label && label !== correct;
            return (
              <button
                key={label}
                type="button"
                aria-pressed={picked === label}
                onClick={() => setPicked(label)}
                className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 py-2.5 text-left font-medium transition-colors ${
                  isCorrect
                    ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                    : isWrong
                      ? "border-red-500 bg-red-50 text-red-900"
                      : "border-slate-300 text-slate-800 hover:border-primary hover:bg-primary-light"
                }`}
              >
                <span className="font-semibold">{label}.</span>
                <span lang="en" className="flex-1">{text}</span>
                {isCorrect ? <Check className="h-5 w-5" aria-label="Đáp án đúng" /> : null}
                {isWrong ? <X className="h-5 w-5" aria-label="Chưa đúng" /> : null}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-5 min-h-24 text-sm leading-relaxed text-slate-600">
          {picked === null ? (
            <p>Chọn một đáp án để xem giải thích.</p>
          ) : (
            <>
              <p>
                <strong className="text-slate-900">
                  {picked === correct ? "Chính xác." : "Chưa đúng, đáp án là B."}
                </strong>{" "}
                “Yesterday” cho biết việc đã xảy ra, nên động từ chia ở quá khứ đơn:
                submitted.
              </p>
              <Link
                href="/dashboard/student/practice-tests"
                className="mt-3 inline-block font-semibold text-primary-hover underline-offset-4 hover:underline"
              >
                Luyện tiếp với đề đầy đủ
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
