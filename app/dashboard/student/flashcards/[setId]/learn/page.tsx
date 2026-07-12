"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { flashcardService } from "@/services/flashcard";
import { AnswerResult, Flashcard, LearnQuestion } from "@/types/flashcard";

type PageProps = {
  params: Promise<{ setId: string }>;
};

const optionLabels = ["A", "B", "C", "D"];

function getTermId(question?: LearnQuestion | Flashcard) {
  const item = question as (LearnQuestion & Flashcard) | undefined;
  return item?.termId ?? item?.term_id ?? "";
}

function getPrompt(question?: LearnQuestion | Flashcard) {
  const item = question as (LearnQuestion & Flashcard) | undefined;
  return item?.prompt ?? item?.term ?? "";
}

function getExplanation(question?: LearnQuestion | Flashcard) {
  const item = question as (LearnQuestion & Flashcard) | undefined;
  return item?.explanation ?? item?.example ?? item?.note;
}

function getOptions(question: LearnQuestion | Flashcard | undefined, cards: Flashcard[]) {
  const explicitOptions = "options" in (question ?? {}) ? (question as LearnQuestion).options : undefined;
  const choices = "choices" in (question ?? {}) ? (question as LearnQuestion).choices : undefined;
  const definition = question?.definition;

  if (explicitOptions?.length) return explicitOptions.slice(0, 4);
  if (choices?.length) return choices.slice(0, 4);

  const wrong = cards
    .filter((card) => card.definition !== definition)
    .map((card) => card.definition)
    .slice(0, 3);

  return [definition, ...wrong].filter(Boolean).sort(() => Math.random() - 0.5) as string[];
}

export default function LearnModePage({ params }: PageProps) {
  const { setId } = use(params);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [question, setQuestion] = useState<LearnQuestion | Flashcard>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [result, setResult] = useState<AnswerResult>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadLearnMode() {
      try {
        setIsLoading(true);
        const [start, fallbackCards] = await Promise.all([
          flashcardService.startLearnMode(setId).catch(() => undefined),
          flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId)),
        ]);

        setCards(fallbackCards);
        setQuestion(start?.firstQuestion ?? fallbackCards[0]);
      } catch (error) {
        console.error("Failed to start learn mode", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadLearnMode();
  }, [setId]);

  const options = useMemo(() => getOptions(question, cards), [cards, question]);
  const isCorrect = result?.correct ?? result?.isCorrect ?? false;

  const submitAnswer = async (answer: string) => {
    if (!question || result) return;

    setSelectedAnswer(answer);
    setIsSubmitting(true);

    try {
      const termId = getTermId(question);
      const response = termId
        ? await flashcardService.submitLearnAnswer(setId, { termId, answer })
        : { correct: answer === question.definition, explanation: getExplanation(question) };

      setResult(response);
    } catch (error) {
      console.error("Failed to submit learn answer", error);
      setResult({ correct: answer === question.definition, explanation: getExplanation(question) });
    } finally {
      setIsSubmitting(false);
    }
  };

  const goNext = () => {
    const nextQuestion = result?.nextQuestion;
    if (nextQuestion) {
      setQuestion(nextQuestion);
    } else {
      const nextIndex = Math.min(currentIndex + 1, cards.length - 1);
      setCurrentIndex(nextIndex);
      setQuestion(cards[nextIndex]);
    }

    setSelectedAnswer("");
    setResult(undefined);
  };

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Learn Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : !question ? (
        <div className="soft-card p-10 text-center">
          <h1 className="text-xl font-bold text-slate-900">Chưa có câu hỏi để học</h1>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Quay lại Study Set
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                ← Study Set Detail
              </Link>
              <h1 className="mt-2 text-3xl font-black text-slate-900">Learn Mode</h1>
              <p className="mt-1 text-sm text-slate-500">Chọn định nghĩa đúng cho từng thuật ngữ.</p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200">
              Question {Math.min(currentIndex + 1, cards.length || currentIndex + 1)} / {cards.length || "?"}
            </div>
          </div>

          <section className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-500">Question</p>
            <h2 className="mt-5 text-5xl font-black text-slate-900">{getPrompt(question)}</h2>

            <div className="mt-8 grid gap-3">
              {options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                const shouldShowCorrect = result && option === (result.correctAnswer ?? question.definition);
                return (
                  <button
                    key={`${option}-${index}`}
                    type="button"
                    disabled={Boolean(result) || isSubmitting}
                    onClick={() => submitAnswer(option)}
                    className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${
                      shouldShowCorrect
                        ? "border-emerald-300 bg-emerald-50"
                        : isSelected
                          ? "border-blue-300 bg-blue-50"
                          : "border-slate-200 bg-white hover:border-blue-300 hover:bg-blue-50"
                    } disabled:cursor-default`}
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-sm font-black text-slate-700">
                      {optionLabels[index] ?? index + 1}
                    </span>
                    <span className="font-semibold text-slate-800">{option}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {result && (
            <section className={`rounded-3xl p-6 ${isCorrect ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-rose-50 ring-1 ring-rose-200"}`}>
              <p className={`text-2xl font-black ${isCorrect ? "text-emerald-700" : "text-rose-700"}`}>
                {isCorrect ? "Correct" : "Incorrect"}
              </p>
              {!isCorrect && <p className="mt-2 text-sm font-semibold text-slate-700">Correct Answer: {result.correctAnswer ?? question.definition}</p>}
              {(result.explanation || getExplanation(question)) && (
                <div className="mt-4 rounded-2xl bg-white/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Explanation</p>
                  <p className="mt-2 text-sm text-slate-700">{result.explanation ?? getExplanation(question)}</p>
                </div>
              )}
              <button
                type="button"
                onClick={goNext}
                disabled={!result.nextQuestion && currentIndex >= cards.length - 1}
                className="mt-5 rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}