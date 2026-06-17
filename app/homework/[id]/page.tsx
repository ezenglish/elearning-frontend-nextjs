"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useMemo, useState } from "react";
import {
  HOMEWORK_META,
  HOMEWORK_QUESTIONS,
} from "@/constants/homework";
import FinishDialog from "@/components/homework/FinishDialog";
import HomeworkQuestion from "@/components/homework/HomeworkQuestion";
import ProgressHeader from "@/components/homework/ProgressHeader";
import QuestionNavigator, {
  type QuestionState,
} from "@/components/homework/QuestionNavigator";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default function HomeworkPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();

  const meta = HOMEWORK_META[id];
  const questions = useMemo(() => HOMEWORK_QUESTIONS[id] ?? [], [id]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [showFinish, setShowFinish] = useState(false);
  const [startTime] = useState(() => Date.now());

  const current = questions[currentIndex];
  const total = questions.length;

  useEffect(() => {
    if (!meta) return;
    document.title = `${meta.title} | Easy English`;
  }, [meta]);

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

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    questions.forEach((q, i) => {
      if (!revealed[i]) return;
      if (answers[i] === q.correctAnswer) correct++;
      else wrong++;
    });
    const answered = correct + wrong;
    const score = answered > 0 ? (correct / total) * 10 : 0;
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    const timeSpent = `${mins}p ${secs}s`;
    return { correct, wrong, score, timeSpent };
  }, [answers, revealed, questions, total, startTime]);

  if (!meta || questions.length === 0) {
    return (
      <div className="section-container section-spacing pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-2xl font-bold text-slate-900">Không tìm thấy bài tập</h1>
          <Link
            href="/dashboard/student/schedule"
            className="mt-4 inline-block text-blue-600 hover:underline"
          >
            ← Về Lịch học
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-container section-spacing pt-24">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/dashboard/student/schedule" className="transition-colors hover:text-blue-600">
            Lịch học
          </Link>
          <span>/</span>
          <span className="text-slate-900">{meta.title}</span>
        </nav>

        <button
          type="button"
          onClick={() => router.push("/dashboard/student/schedule")}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-blue-600"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Quay lại
        </button>

        <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
          <div className="space-y-6">
            <ProgressHeader
              title={meta.title}
              lesson={meta.lesson}
              deadline={meta.deadline}
              currentQuestion={currentIndex + 1}
              totalQuestions={total}
              progressPercent={((currentIndex + 1) / total) * 100}
            />

            {current && (
              <HomeworkQuestion
                question={current}
                selectedAnswer={answers[currentIndex] ?? null}
                showResult={!!revealed[currentIndex]}
                onSelectAnswer={handleSelect}
              />
            )}

            <div className="flex flex-wrap justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
              >
                Câu trước
              </button>

              {currentIndex < total - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Câu sau
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowFinish(true)}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Hoàn thành bài tập
                </button>
              )}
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
      </div>

      <FinishDialog
        isOpen={showFinish}
        score={stats.score}
        correct={stats.correct}
        wrong={stats.wrong}
        timeSpent={stats.timeSpent}
        onReview={() => setShowFinish(false)}
        onBackToSchedule={() => router.push("/dashboard/student/schedule")}
      />
    </div>
  );
}
