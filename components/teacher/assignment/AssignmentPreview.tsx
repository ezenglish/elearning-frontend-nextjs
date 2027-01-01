"use client";

import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { useMemo, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import ExamQuestionContent from "@/components/homework/ExamQuestionContent";
import { flattenQuestions } from "@/components/homework/flatten-questions";
import { Button } from "@/components/ui/button";
import type { FullAssignment } from "@/types/assignment.type";

/** The homework drawn with the same component students use. Nothing is saved. */
export default function AssignmentPreview({
  assignment,
  onClose,
}: {
  assignment: FullAssignment;
  onClose: () => void;
}) {
  const questions = useMemo(() => flattenQuestions(assignment), [assignment]);
  const [index, setIndex] = useState(0);
  const [phone, setPhone] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const question = questions[index];

  return (
    <div className="min-h-dvh bg-[var(--background)] px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-[900px]">
        <button
          type="button"
          onClick={onClose}
          className="focus-ring mb-2 inline-flex items-center gap-2 rounded text-sm font-semibold text-slate-600 hover:text-primary-hover"
        >
          <ArrowLeft className="h-4.5 w-4.5" aria-hidden="true" />
          Về soạn bài
        </button>
        <h1 className="text-[1.5rem] font-bold leading-8 text-slate-900">Xem trước</h1>
        <p className="text-slate-600">{assignment.title}. Đây là phần câu hỏi học viên sẽ thấy, câu trả lời ở đây không được lưu.</p>
        <div className="relative isolate my-5 hidden w-fit rounded-xl bg-[#E9EEF5] p-1 md:flex" role="group" aria-label="Cỡ màn hình">
          <SlidingThumb />
          {["Máy tính", "Điện thoại"].map((label, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={phone === Boolean(i)}
              onClick={() => setPhone(Boolean(i))}
              className={`focus-ring h-10 rounded-lg px-4 text-sm font-semibold ${
                phone === Boolean(i) ? "bg-white text-primary-hover" : "text-slate-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {question ? (
          <div className={`mt-5 ${phone ? "mx-auto max-w-[390px] rounded-3xl border border-border bg-[var(--background)] p-4" : ""}`}>
            <ExamQuestionContent
              key={question.id}
              question={question}
              selectedOptionId={answers[question.id] ?? null}
              showResult={false}
              onSelect={(optionId) => setAnswers({ ...answers, [question.id]: optionId })}
            />
            <div className="mt-5 flex items-center justify-between gap-3">
              <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                Câu trước
              </Button>
              <span className="text-sm tabular-nums text-slate-600">{index + 1}/{questions.length}</span>
              <Button disabled={index === questions.length - 1} onClick={() => setIndex(index + 1)}>
                Câu sau
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : (
          <p className="soft-card mt-5 p-8 text-center text-slate-600">Bài tập chưa có câu hỏi nào.</p>
        )}
      </div>
    </div>
  );
}
