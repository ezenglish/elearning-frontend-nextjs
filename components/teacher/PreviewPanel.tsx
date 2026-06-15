"use client";

import { useState } from "react";
import type { HomeworkQuestionData } from "@/constants/homework";
import HomeworkQuestion from "@/components/homework/HomeworkQuestion";
import ProgressHeader from "@/components/homework/ProgressHeader";
import QuestionNavigator, {
  type QuestionState,
} from "@/components/homework/QuestionNavigator";

type PreviewPanelProps = {
  title: string;
  lesson: string;
  deadline: string;
  questions: HomeworkQuestionData[];
};

export default function PreviewPanel({
  title,
  lesson,
  deadline,
  questions,
}: PreviewPanelProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const current = questions[currentIndex];
  const total = questions.length;

  const handleSelect = (key: string) => {
    if (revealed[currentIndex]) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: key }));
    setRevealed((prev) => ({ ...prev, [currentIndex]: true }));
  };

  const getQuestionState = (index: number): QuestionState => {
    if (index === currentIndex) return "current";
    if (!revealed[index]) return "unanswered";
    const q = questions[index];
    const ans = answers[index];
    return ans === q.correctAnswer ? "answered" : "wrong";
  };

  if (!current) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-slate-500">
        Thêm ít nhất một câu hỏi để xem trước.
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_240px]">
      <div className="space-y-6">
        <ProgressHeader
          title={title || "Tiêu đề bài tập"}
          lesson={lesson || "Buổi học"}
          deadline={deadline || "—"}
          currentQuestion={currentIndex + 1}
          totalQuestions={total}
          progressPercent={((currentIndex + 1) / total) * 100}
        />

        <HomeworkQuestion
          question={current}
          selectedAnswer={answers[currentIndex] ?? null}
          showResult={!!revealed[currentIndex]}
          onSelectAnswer={handleSelect}
        />

        <div className="flex justify-between gap-3">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
          >
            Câu trước
          </button>
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
            disabled={currentIndex === total - 1}
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-40"
          >
            Câu sau
          </button>
        </div>
      </div>

      <div className="hidden lg:block">
        <QuestionNavigator
          total={total}
          currentIndex={currentIndex}
          getQuestionState={getQuestionState}
          onNavigate={setCurrentIndex}
        />
      </div>
    </div>
  );
}
