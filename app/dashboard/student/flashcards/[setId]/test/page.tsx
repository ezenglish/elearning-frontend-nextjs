"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { flashcardService } from "@/services/flashcard";
import { Flashcard, TestAnswer, TestQuestion, TestQuestionType, TestResult } from "@/types/flashcard";

type PageProps = { params: Promise<{ setId: string }> };

const questionTypes: TestQuestionType[] = ["multiple_choice", "written", "true_false"];

function getTermId(question: TestQuestion) {
  return question.termId ?? question.term_id ?? "";
}

function getPrompt(question: TestQuestion) {
  if (question.type === "written") return question.definition ?? question.prompt ?? "";
  return question.prompt ?? question.term ?? "";
}

function normalizeGeneratedTest(data: TestQuestion[] | { questions: TestQuestion[] }) {
  return Array.isArray(data) ? data : data.questions;
}

function buildFallbackQuestions(cards: Flashcard[]): TestQuestion[] {
  return cards.slice(0, 20).map((card, index) => {
    const type = questionTypes[index % questionTypes.length];
    if (type === "written") return { term_id: card.term_id, type, definition: card.definition, term: card.term };
    if (type === "true_false") return { term_id: card.term_id, type, term: card.term, promptDefinition: card.definition };
    const wrong = cards.filter((item) => item.term_id !== card.term_id).map((item) => item.definition).slice(0, 3);
    return { term_id: card.term_id, type, term: card.term, definition: card.definition, options: [card.definition, ...wrong].sort(() => Math.random() - 0.5) };
  });
}

export default function TestModePage({ params }: PageProps) {
  const { setId } = use(params);
  const [questions, setQuestions] = useState<TestQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [result, setResult] = useState<TestResult>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadTest() {
      try {
        setIsLoading(true);
        const data = await flashcardService.generateTest(setId, { questionCount: 20, questionTypes }).catch(async () => {
          const cards = await flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId));
          return buildFallbackQuestions(cards);
        });
        setQuestions(normalizeGeneratedTest(data));
      } catch (error) {
        console.error("Failed to generate test", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadTest();
  }, [setId]);

  const builtAnswers = useMemo<TestAnswer[]>(
    () =>
      questions
        .filter((question, index) => answers[`${getTermId(question)}-${index}`] !== undefined)
        .map((question, index) => ({
          termId: getTermId(question),
          type: question.type,
          userAnswer: answers[`${getTermId(question)}-${index}`],
          promptDefinition: question.promptDefinition,
        })),
    [answers, questions],
  );

  const submit = async () => {
    try {
      const response = await flashcardService.submitTest(setId, { answers: builtAnswers });
      setResult(response);
    } catch (error) {
      console.error("Failed to submit test", error);
      let correct = 0;
      questions.forEach((question, index) => {
        const value = answers[`${getTermId(question)}-${index}`];
        if (question.type === "multiple_choice" && value === question.definition) correct += 1;
        if (question.type === "written" && String(value ?? "").toLowerCase() === String(question.term ?? "").toLowerCase()) correct += 1;
        if (question.type === "true_false" && value === true) correct += 1;
      });
      setResult({ score: correct, accuracy: questions.length ? Math.round((correct / questions.length) * 100) : 0 });
    }
  };

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Test Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20"><div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" /></div>
      ) : (
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">← Study Set Detail</Link>
              <h1 className="mt-2 text-3xl font-black text-slate-900">Test Mode</h1>
              <p className="mt-1 text-sm text-slate-500">Multiple Choice • Fill Blank • True False</p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200">
              {builtAnswers.length}/{questions.length} answered
            </div>
          </div>

          <div className="space-y-4">
            {questions.map((question, index) => {
              const key = `${getTermId(question)}-${index}`;
              return (
                <section key={key} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-black text-slate-900">Question {index + 1}</p>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold uppercase text-blue-600">{question.type.replace("_", " ")}</span>
                  </div>
                  <h2 className="mt-4 text-2xl font-bold text-slate-900">{getPrompt(question)}</h2>

                  {question.type === "multiple_choice" && (
                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {(question.options ?? question.choices ?? []).map((option) => (
                        <button
                          key={option}
                          type="button"
                          disabled={Boolean(result)}
                          onClick={() => setAnswers((current) => ({ ...current, [key]: option }))}
                          className={`rounded-2xl border p-4 text-left text-sm font-semibold transition ${answers[key] === option ? "border-blue-400 bg-blue-50 text-blue-700" : "border-slate-200 hover:border-blue-300"}`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}

                  {question.type === "written" && (
                    <input
                      value={String(answers[key] ?? "")}
                      disabled={Boolean(result)}
                      onChange={(event) => setAnswers((current) => ({ ...current, [key]: event.target.value }))}
                      placeholder="Fill blank"
                      className="mt-5 w-full rounded-2xl border border-slate-200 px-5 py-4 font-semibold outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                    />
                  )}

                  {question.type === "true_false" && (
                    <div className="mt-5 flex gap-3">
                      {[true, false].map((value) => (
                        <button
                          key={String(value)}
                          type="button"
                          disabled={Boolean(result)}
                          onClick={() => setAnswers((current) => ({ ...current, [key]: value }))}
                          className={`rounded-2xl border px-6 py-3 text-sm font-bold transition ${answers[key] === value ? "border-blue-400 bg-blue-50 text-blue-700" : "border-slate-200 hover:border-blue-300"}`}
                        >
                          {value ? "True" : "False"}
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          <button type="button" onClick={submit} disabled={Boolean(result) || builtAnswers.length !== questions.length} className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
            Submit Test
          </button>

          {result && (
            <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <h2 className="text-2xl font-black text-slate-900">Result</h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-4">
                <div className="rounded-2xl bg-blue-50 p-4"><p className="text-xs font-bold uppercase text-blue-500">Score</p><p className="mt-2 text-3xl font-black text-blue-700">{result.score ?? 0}</p></div>
                <div className="rounded-2xl bg-emerald-50 p-4"><p className="text-xs font-bold uppercase text-emerald-500">Accuracy</p><p className="mt-2 text-3xl font-black text-emerald-700">{result.accuracy ?? 0}%</p></div>
                <div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs font-bold uppercase text-slate-400">Correct Answers</p><p className="mt-2 text-3xl font-black text-slate-900">{(result.correctAnswers ?? result.correct_answers ?? []).length}</p></div>
                <div className="rounded-2xl bg-rose-50 p-4"><p className="text-xs font-bold uppercase text-rose-400">Incorrect Answers</p><p className="mt-2 text-3xl font-black text-rose-700">{(result.incorrectAnswers ?? result.incorrect_answers ?? []).length}</p></div>
              </div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}