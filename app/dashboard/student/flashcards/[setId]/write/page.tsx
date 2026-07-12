"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { flashcardService } from "@/services/flashcard";
import { AnswerResult, Flashcard, TestQuestion } from "@/types/flashcard";

type PageProps = {
  params: Promise<{ setId: string }>;
};

function getTermId(question?: TestQuestion | Flashcard) {
  const item = question as (TestQuestion & Flashcard) | undefined;
  return item?.termId ?? item?.term_id ?? "";
}

function getDefinition(question?: TestQuestion | Flashcard) {
  return question?.definition ?? "";
}

function getCorrectTerm(question?: TestQuestion | Flashcard) {
  const item = question as (TestQuestion & Flashcard) | undefined;
  return item?.term ?? item?.prompt ?? "";
}

export default function WriteModePage({ params }: PageProps) {
  const { setId } = use(params);
  const [question, setQuestion] = useState<TestQuestion | Flashcard>();
  const [fallbackCards, setFallbackCards] = useState<Flashcard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<AnswerResult>();
  const [isLoading, setIsLoading] = useState(true);

  const loadQuestion = async () => {
    try {
      setIsLoading(true);
      const data = await flashcardService.getWriteQuestion(setId);
      setQuestion(data);
    } catch (error) {
      console.error("Failed to load write question", error);
      const cards = fallbackCards.length ? fallbackCards : await flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId));
      setFallbackCards(cards);
      setQuestion(cards[cardIndex]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setId]);

  const submit = async () => {
    if (!question || !answer.trim()) return;

    const termId = getTermId(question);
    try {
      const response = termId
        ? await flashcardService.submitWriteAnswer(setId, { termId, answer: answer.trim() })
        : { correct: answer.trim().toLowerCase() === getCorrectTerm(question).toLowerCase() };
      setResult(response);
    } catch (error) {
      console.error("Failed to submit write answer", error);
      setResult({ correct: answer.trim().toLowerCase() === getCorrectTerm(question).toLowerCase(), correctAnswer: getCorrectTerm(question) });
    }
  };

  const next = async () => {
    setAnswer("");
    setResult(undefined);

    if (fallbackCards.length) {
      const nextIndex = Math.min(cardIndex + 1, fallbackCards.length - 1);
      setCardIndex(nextIndex);
      setQuestion(fallbackCards[nextIndex]);
      return;
    }

    await loadQuestion();
  };

  const isCorrect = result?.correct ?? result?.isCorrect ?? false;

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Write Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : !question ? (
        <div className="soft-card p-10 text-center">
          <h1 className="text-xl font-bold text-slate-900">Chưa có câu hỏi Write Mode</h1>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Quay lại Study Set
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-3xl space-y-6">
          <div>
            <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
              ← Study Set Detail
            </Link>
            <h1 className="mt-2 text-3xl font-black text-slate-900">Write Mode</h1>
            <p className="mt-1 text-sm text-slate-500">Nhìn definition và nhập đúng term.</p>
          </div>

          <section className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-500">Definition</p>
            <h2 className="mt-5 text-4xl font-black text-slate-900">{getDefinition(question)}</h2>

            <label className="mt-8 block text-sm font-bold text-slate-700" htmlFor="write-answer">
              Input
            </label>
            <input
              id="write-answer"
              value={answer}
              disabled={Boolean(result)}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") submit();
              }}
              placeholder="__________"
              className="mt-3 w-full rounded-2xl border border-slate-200 px-5 py-4 text-lg font-semibold text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50"
            />

            <button
              type="button"
              onClick={submit}
              disabled={!answer.trim() || Boolean(result)}
              className="mt-5 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit
            </button>
          </section>

          {result && (
            <section className={`rounded-3xl p-6 ${isCorrect ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-rose-50 ring-1 ring-rose-200"}`}>
              <p className={`text-2xl font-black ${isCorrect ? "text-emerald-700" : "text-rose-700"}`}>{isCorrect ? "Correct" : "Incorrect"}</p>
              {!isCorrect && <p className="mt-2 text-sm font-semibold text-slate-700">Correct Answer: {result.correctAnswer ?? getCorrectTerm(question)}</p>}
              <button type="button" onClick={next} className="mt-5 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
                Next
              </button>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}