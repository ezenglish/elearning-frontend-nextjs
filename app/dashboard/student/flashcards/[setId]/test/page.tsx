"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";
import { Flashcard, TestAnswer, TestQuestion, TestQuestionType, TestResult } from "@/types/flashcard";

type PageProps = { params: Promise<{ setId: string }> };
type ReviewFilter = "all" | "wrong" | "correct";

const questionTypes: TestQuestionType[] = ["multiple_choice", "written", "true_false"];
const optionLabels = ["A", "B", "C", "D", "E", "F"];

function getTermId(question: TestQuestion) {
  return question.termId ?? question.term_id ?? "";
}

function getQuestionKey(question: TestQuestion, index: number) {
  return `${getTermId(question)}-${index}`;
}

function normalizeGeneratedTest(data: TestQuestion[] | { questions: TestQuestion[] }) {
  return Array.isArray(data) ? data : data.questions;
}

function buildFallbackQuestions(cards: Flashcard[]): TestQuestion[] {
  return cards.slice(0, 12).map((card, index) => {
    const type = questionTypes[index % questionTypes.length];
    if (type === "written") return { term_id: card.term_id, type, definition: card.definition, term: card.term };
    if (type === "true_false") return { term_id: card.term_id, type, term: card.term, promptDefinition: card.definition };
    const wrong = cards
      .filter((item) => item.term_id !== card.term_id)
      .map((item) => item.definition)
      .slice(0, 3);
    return {
      term_id: card.term_id,
      type,
      term: card.term,
      definition: card.definition,
      options: [card.definition, ...wrong].sort(() => Math.random() - 0.5),
    };
  });
}

function getTypeMeta(type: TestQuestionType) {
  if (type === "multiple_choice") return { icon: "📝", label: "MCQ", fullLabel: "Multiple Choice" };
  if (type === "written") return { icon: "✍️", label: "Written", fullLabel: "Written" };
  return { icon: "✓", label: "T/F", fullLabel: "True False" };
}

function getQuestionText(question: TestQuestion) {
  return question.questionText ?? question.question_text ?? question.prompt ?? "";
}

function getQuestionInstruction(question: TestQuestion) {
  if (question.type === "multiple_choice") return "Choose the correct English word";
  if (question.type === "written") return "Write the English word";
  return "True or false";
}

function getQuestionPrompt(question: TestQuestion) {
  const questionText = getQuestionText(question);
  if (question.type === "multiple_choice") return questionText || question.definition || question.term || "";
  if (question.type === "written") return questionText || question.definition || question.promptDefinition || "";
  const definition = question.promptDefinition ?? question.definition ?? questionText;
  if (definition) return `"${question.term ?? questionText ?? "This word"}" means "${definition}".`;
  return questionText || question.term || "";
}

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return `${minutes}:${seconds}`;
}

type SubmittedResultItem = {
  termId?: string;
  term_id?: string;
  term?: string;
  definition?: string;
  type?: TestQuestionType;
  userAnswer?: string | boolean;
  isCorrect?: boolean;
  is_correct?: boolean;
  pronunciation?: string;
  example?: string;
  example_translation?: string;
  audio_url?: string;
};

type TermReviewDetail = Pick<Flashcard, "pronunciation" | "example" | "example_translation" | "audio_url">;

function normalizeText(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function getResultItems(result?: TestResult) {
  return (result?.results ?? []) as SubmittedResultItem[];
}

function getResultAccuracy(result: TestResult | undefined, totalQuestions: number) {
  if (!result || totalQuestions === 0) return 0;
  if (typeof result.accuracy === "number") return Math.round(result.accuracy);
  if (typeof result.score === "number" && result.score <= 100) return Math.round(result.score);
  const correctCount = result.correctCount ?? result.correct_count ?? 0;
  return Math.round((correctCount / totalQuestions) * 100);
}

function getResultCorrectCount(result: TestResult | undefined, totalQuestions: number) {
  if (!result) return 0;
  if (typeof result.correctCount === "number") return result.correctCount;
  if (typeof result.correct_count === "number") return result.correct_count;
  if (typeof result.score === "number" && result.score <= 100) return Math.round((result.score / 100) * totalQuestions);
  return Math.round(result.score ?? 0);
}

function getAccuracyMeta(accuracy: number) {
  if (accuracy >= 90) {
    return {
      text: "Outstanding!",
      performance: "Excellent",
      advice: "You have a strong command of this vocabulary set.",
      cardClass: "border-emerald-200 bg-emerald-50 text-emerald-700",
      barClass: "bg-emerald-500",
      ringClass: "ring-emerald-200",
      circleColor: "#10b981",
    };
  }
  if (accuracy >= 70) {
    return {
      text: "Great Job!",
      performance: "Good",
      advice: "You are close to mastery. Review a few terms to improve.",
      cardClass: "border-blue-200 bg-blue-50 text-blue-700",
      barClass: "bg-blue-500",
      ringClass: "ring-blue-200",
      circleColor: "#3b82f6",
    };
  }
  if (accuracy >= 50) {
    return {
      text: "Good effort!",
      performance: "Average",
      advice: "Keep reviewing the missed questions to build confidence.",
      cardClass: "border-amber-200 bg-amber-50 text-amber-700",
      barClass: "bg-amber-500",
      ringClass: "ring-amber-200",
      circleColor: "#f59e0b",
    };
  }
  return {
    text: "Keep Practicing!",
    performance: "Needs Practice",
    advice: "Keep practicing to improve your vocabulary.",
    cardClass: "border-rose-200 bg-rose-50 text-rose-700",
    barClass: "bg-rose-500",
    ringClass: "ring-rose-200",
    circleColor: "#f43f5e",
  };
}

function getSpeedLabel(totalSeconds: number, totalQuestions: number) {
  if (!totalQuestions) return "No timing data";
  const secondsPerQuestion = totalSeconds / totalQuestions;
  if (secondsPerQuestion <= 8) return "Excellent speed";
  if (secondsPerQuestion <= 18) return "Average speed";
  return "Slow pace";
}

function formatAnswer(value: string | boolean | undefined) {
  if (typeof value === "boolean") return value ? "True" : "False";
  const text = String(value ?? "").trim();
  return text || "No answer";
}

export default function TestModePage({ params }: PageProps) {
  const { setId } = use(params);
  const [questions, setQuestions] = useState<TestQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [result, setResult] = useState<TestResult>();
  const [isLoading, setIsLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [termCount, setTermCount] = useState<number>();
  const [termDetails, setTermDetails] = useState<Record<string, TermReviewDetail>>({});
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>("wrong");
  const [openReviewKey, setOpenReviewKey] = useState<string>();
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    async function loadTest() {
      try {
        setIsLoading(true);
        setLoadError("");
        const cards = await flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId));
        setTermCount(cards.length);
        setTermDetails(
          Object.fromEntries(
            cards.map((card) => [
              card.term_id,
              {
                pronunciation: card.pronunciation,
                example: card.example,
                example_translation: card.example_translation,
                audio_url: card.audio_url,
              },
            ]),
          ),
        );
        const data = await flashcardService.generateTest(setId, { questionCount: 12, questionTypes }).catch(async () => buildFallbackQuestions(cards));
        setQuestions(normalizeGeneratedTest(data).slice(0, 12));
      } catch (error) {
        console.error("Failed to generate test", error);
        setLoadError(
          getApiErrorMessage(error, "Không thể tạo đề kiểm tra. Vui lòng thử lại.")
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadTest();
  }, [setId, retryKey]);

  useEffect(() => {
    if (isLoading || result) return;
    const timer = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isLoading, result]);

  const currentQuestion = questions[currentIndex];
  const currentKey = currentQuestion ? getQuestionKey(currentQuestion, currentIndex) : "";
  const answeredCount = useMemo(
    () => questions.filter((question, index) => answers[getQuestionKey(question, index)] !== undefined && String(answers[getQuestionKey(question, index)]).trim() !== "").length,
    [answers, questions],
  );
  const progressPercent = questions.length ? Math.round((answeredCount / questions.length) * 100) : 0;
  const unansweredCount = Math.max(questions.length - answeredCount, 0);

  const builtAnswers = useMemo<TestAnswer[]>(
    () =>
      questions
        .filter((question, index) => {
          const value = answers[getQuestionKey(question, index)];
          return value !== undefined && String(value).trim() !== "";
        })
        .map((question, index) => ({
          termId: getTermId(question),
          type: question.type,
          userAnswer: answers[getQuestionKey(question, index)],
          promptDefinition: question.promptDefinition,
        })),
    [answers, questions],
  );

  const reviewItems = useMemo(
    () =>
      questions.map((question, index) => {
        const value = answers[getQuestionKey(question, index)];
        const termId = getTermId(question);
        const submittedResult = getResultItems(result).find((item) => (item.termId ?? item.term_id) === termId);
        const termDetail = termDetails[termId];
        const isCorrect =
          submittedResult?.isCorrect ??
          submittedResult?.is_correct ??
          ((question.type === "multiple_choice" && normalizeText(value) === normalizeText(question.term)) ||
            (question.type === "written" && normalizeText(value) === normalizeText(question.term)) ||
            (question.type === "true_false" && value === (question.promptDefinition === question.definition)));
        return {
          question,
          index,
          value: submittedResult?.userAnswer ?? value,
          isCorrect,
          correctAnswer: submittedResult?.term ?? question.term ?? question.definition ?? "",
          definition: submittedResult?.definition ?? question.definition ?? question.promptDefinition ?? getQuestionText(question),
          pronunciation: submittedResult?.pronunciation ?? termDetail?.pronunciation,
          example: submittedResult?.example ?? termDetail?.example,
          exampleTranslation: submittedResult?.example_translation ?? termDetail?.example_translation,
          audioUrl: submittedResult?.audio_url ?? termDetail?.audio_url,
        };
      }),
    [answers, questions, result, termDetails],
  );

  const resultAccuracy = getResultAccuracy(result, questions.length);
  const resultCorrectCount = getResultCorrectCount(result, questions.length);
  const accuracyMeta = getAccuracyMeta(resultAccuracy);
  const speedLabel = getSpeedLabel(elapsedSeconds, questions.length);
  const wrongCount = reviewItems.filter((item) => !item.isCorrect).length;
  const correctCount = reviewItems.filter((item) => item.isCorrect).length;
  const filteredReviewItems = reviewItems.filter((item) => {
    if (reviewFilter === "wrong") return !item.isCorrect;
    if (reviewFilter === "correct") return item.isCorrect;
    return true;
  });

  const typeStats = questionTypes.map((type) => {
    const items = reviewItems.filter((item) => item.question.type === type);
    const correct = items.filter((item) => item.isCorrect).length;
    return { type, correct, total: items.length, accuracy: items.length ? Math.round((correct / items.length) * 100) : 0 };
  });

  const weakestType = typeStats
    .filter((item) => item.total > 0)
    .sort((a, b) => a.accuracy - b.accuracy)[0];

  const setAnswer = useCallback(
    (value: string | boolean) => {
      if (!currentQuestion || result) return;
      setAnswers((current) => ({ ...current, [currentKey]: value }));
    },
    [currentKey, currentQuestion, result],
  );

  const goToQuestion = useCallback(
    (index: number) => {
      setCurrentIndex(Math.min(Math.max(index, 0), questions.length - 1));
    },
    [questions.length],
  );

  const retryTest = () => {
    setAnswers({});
    setResult(undefined);
    setCurrentIndex(0);
    setElapsedSeconds(0);
    setReviewFilter("wrong");
    setOpenReviewKey(undefined);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const playPronunciation = (term: string, audioUrl?: string) => {
    if (audioUrl) {
      new Audio(audioUrl).play().catch((error) => console.error("Failed to play pronunciation audio", error));
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window && term) {
      const utterance = new SpeechSynthesisUtterance(term);
      utterance.lang = "en-GB";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  const submit = async () => {
    try {
      const response = await flashcardService.submitTest(setId, { answers: builtAnswers });
      setResult(response);
    } catch (error) {
      console.error("Failed to submit test", error);
      notify.error(
        getApiErrorMessage(error, "Không thể nộp bài kiểm tra. Vui lòng thử lại.")
      );
      const correct = reviewItems.filter((item) => item.isCorrect).length;
      setResult({ score: correct, accuracy: questions.length ? Math.round((correct / questions.length) * 100) : 0 });
    } finally {
      setReviewFilter("wrong");
      setOpenReviewKey(undefined);
      setShowSubmitConfirm(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!currentQuestion || result || showSubmitConfirm) return;
      const target = event.target as HTMLElement | null;
      const isTyping = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";

      if (currentQuestion.type === "multiple_choice" && !isTyping && ["1", "2", "3", "4"].includes(event.key)) {
        const option = (currentQuestion.options ?? currentQuestion.choices ?? [])[Number(event.key) - 1];
        if (option) setAnswer(option);
      }

      if (event.key === "ArrowLeft" && !isTyping) {
        event.preventDefault();
        goToQuestion(currentIndex - 1);
      }

      if (event.key === "ArrowRight" && !isTyping) {
        event.preventDefault();
        goToQuestion(currentIndex + 1);
      }

      if (event.key === "Enter") {
        event.preventDefault();
        if (currentIndex === questions.length - 1) setShowSubmitConfirm(true);
        else goToQuestion(currentIndex + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, currentQuestion, goToQuestion, questions.length, result, setAnswer, showSubmitConfirm]);

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Test Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="mx-auto flex max-w-2xl flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl pb-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-800">
                ← Study Set Detail
              </Link>
              <p className="mt-4 text-sm font-bold text-slate-500">Business Vocabulary{termCount !== undefined ? ` • ${termCount} Terms` : ""}</p>
              <h1 className="mt-1 text-3xl font-black text-slate-950">Test Mode</h1>
              <p className="mt-1 text-sm text-slate-500">📝 MCQ • ✍️ Written • ✓ True False</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:min-w-72">
              <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-indigo-100">
                <p className="text-xs font-bold text-indigo-500">Answered</p>
                <p className="mt-1 text-2xl font-black text-slate-900">
                  {answeredCount} / {questions.length}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-500">{progressPercent}%</p>
                <div className="mt-2 h-2 rounded-full bg-indigo-50">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
              <div className="rounded-2xl bg-indigo-600 px-4 py-3 text-white shadow-sm shadow-indigo-100">
                <p className="text-xs font-bold text-indigo-100">Elapsed Time</p>
                <p className="mt-1 text-2xl font-black tabular-nums">{formatTime(elapsedSeconds)}</p>
              </div>
            </div>
          </div>

          {result ? (
            <section className="mt-6 space-y-5">
              <div className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                <div className={`border-b p-6 ${accuracyMeta.cardClass}`}>
                  <p className="text-sm font-bold uppercase tracking-[0.2em]">🎉 Test Completed</p>
                  <h2 className="mt-2 text-3xl font-black text-slate-950">{accuracyMeta.text}</h2>
                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    You answered <span className="font-black text-slate-950">{resultCorrectCount} out of {questions.length}</span> correctly. {accuracyMeta.advice}
                  </p>
                </div>

                <div className="p-6">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
                      <p className="text-xs font-bold uppercase text-indigo-600">🏆 Score</p>
                      <p className="mt-2 text-3xl font-black text-indigo-700">
                        {resultCorrectCount} / {questions.length}
                      </p>
                    </div>
                    <div className={`rounded-2xl border p-4 ${accuracyMeta.cardClass}`}>
                      <p className="text-xs font-bold uppercase">🎯 Accuracy</p>
                      <p className="mt-2 text-3xl font-black">{resultAccuracy}%</p>
                    </div>
                    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                      <p className="text-xs font-bold uppercase text-blue-600">⏱ Time</p>
                      <p className="mt-2 text-3xl font-black text-blue-700">{formatTime(elapsedSeconds)}</p>
                      <p className="mt-1 text-xs font-bold text-blue-600">{speedLabel}</p>
                    </div>
                    <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
                      <p className="text-xs font-bold uppercase text-orange-600">📈 Performance</p>
                      <p className="mt-2 text-2xl font-black text-orange-700">{accuracyMeta.performance}</p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 lg:grid-cols-[220px_1fr]">
                    <div className="rounded-3xl border border-slate-100 bg-slate-50 p-5 text-center">
                      <div
                        className={`mx-auto grid h-36 w-36 place-items-center rounded-full ${accuracyMeta.ringClass}`}
                        style={{ background: `conic-gradient(${accuracyMeta.circleColor} ${resultAccuracy}%, #e2e8f0 0)` }}
                      >
                        <div className="grid h-28 w-28 place-items-center rounded-full bg-white shadow-inner">
                          <span className="text-3xl font-black text-slate-950">{resultAccuracy}%</span>
                        </div>
                      </div>
                      <div className="mt-4 h-2 rounded-full bg-slate-200">
                        <div className={`h-full rounded-full ${accuracyMeta.barClass}`} style={{ width: `${resultAccuracy}%` }} />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-3xl border border-slate-100 bg-white p-5">
                        <p className="text-sm font-black text-slate-950">Question types</p>
                        <div className="mt-3 space-y-3">
                          {typeStats.map(({ type, correct, total }) => (
                            <div key={type} className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                              <span className="font-bold text-slate-700">{getTypeMeta(type).icon} {getTypeMeta(type).label}</span>
                              <span className="font-black text-slate-950">{correct}/{total}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="rounded-3xl border border-slate-100 bg-white p-5">
                        <p className="text-sm font-black text-slate-950">Error analysis</p>
                        <p className="mt-3 text-sm font-semibold text-slate-600">
                          {wrongCount === 0
                            ? "No mistakes. Excellent work!"
                            : weakestType
                              ? `Focus on ${getTypeMeta(weakestType.type).fullLabel}. Accuracy in this type is ${weakestType.accuracy}%.`
                              : "Review the highlighted incorrect answers below."}
                        </p>
                        <div className="mt-4 space-y-2">
                          <div className="flex items-center gap-3 text-xs font-bold text-emerald-700">
                            Correct <div className="h-2 flex-1 rounded-full bg-emerald-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${questions.length ? (correctCount / questions.length) * 100 : 0}%` }} /></div> {correctCount}
                          </div>
                          <div className="flex items-center gap-3 text-xs font-bold text-rose-700">
                            Wrong <div className="h-2 flex-1 rounded-full bg-rose-100"><div className="h-full rounded-full bg-rose-500" style={{ width: `${questions.length ? (wrongCount / questions.length) * 100 : 0}%` }} /></div> {wrongCount}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={retryTest} className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700">
                      Retry Test
                    </button>
                    <button type="button" onClick={() => setReviewFilter("wrong")} className="rounded-2xl bg-rose-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-rose-100 transition hover:bg-rose-600">
                      Review Mistakes
                    </button>
                    <Link href={`/dashboard/student/flashcards/${setId}`} className="rounded-2xl border border-indigo-200 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-50">
                      Back to Study Set
                    </Link>
                    <Link href={`/dashboard/student/flashcards/${setId}/learn`} className="rounded-2xl border border-emerald-200 px-5 py-3 text-sm font-bold text-emerald-700 transition hover:border-emerald-400 hover:bg-emerald-50">
                      Continue Learning
                    </Link>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xl font-black text-slate-950">Review Answers</h3>
                    <p className="mt-1 text-sm font-semibold text-slate-500">Filter long reviews and expand a question to view details.</p>
                  </div>
                  <div className="flex rounded-2xl bg-slate-100 p-1">
                    {([
                      ["all", `All ${reviewItems.length}`],
                      ["wrong", `Wrong ${wrongCount}`],
                      ["correct", `Correct ${correctCount}`],
                    ] as Array<[ReviewFilter, string]>).map(([filter, label]) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setReviewFilter(filter)}
                        className={`rounded-xl px-3 py-2 text-xs font-black transition ${reviewFilter === filter ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {filteredReviewItems.length === 0 ? (
                    <div className="rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">No questions in this filter.</div>
                  ) : (
                    filteredReviewItems.map(({ question, index, value, isCorrect, correctAnswer, definition, pronunciation, example, exampleTranslation, audioUrl }) => {
                      const reviewKey = getQuestionKey(question, index);
                      const isOpen = openReviewKey === reviewKey;
                      return (
                        <div
                          key={reviewKey}
                          className={`rounded-2xl border transition ${isCorrect ? "border-emerald-100 bg-emerald-50/70" : "border-rose-100 bg-rose-50/70"}`}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenReviewKey(isOpen ? undefined : reviewKey)}
                            className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-lg ${isCorrect ? "text-emerald-600" : "text-rose-600"}`}>{isCorrect ? "✅" : "❌"}</span>
                                <p className="font-black text-slate-900">Q{index + 1}</p>
                                <span className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-black text-slate-600 ring-1 ring-slate-200">
                                  {getTypeMeta(question.type).icon} {getTypeMeta(question.type).label}
                                </span>
                                <span className={`rounded-full px-2.5 py-1 text-[11px] font-black ${isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                                  {isCorrect ? "Correct" : "View Details →"}
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-1 text-sm font-semibold text-slate-700">{getQuestionPrompt(question)}</p>
                            </div>
                            <span className="text-lg font-black text-slate-400">{isOpen ? "▲" : "▼"}</span>
                          </button>

                          {isOpen && (
                            <div className="border-t border-white/80 px-4 pb-4 pt-3">
                              <div className="grid gap-3 sm:grid-cols-2">
                                <p className="rounded-2xl bg-white/80 p-3 text-sm text-slate-600">
                                  Your answer<br /><span className="font-black text-slate-950">{formatAnswer(value)}</span>
                                </p>
                                <div className="rounded-2xl bg-white/80 p-3 text-sm text-slate-600">
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      Correct answer<br /><span className="font-black text-emerald-700">{String(correctAnswer || "N/A")}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => playPronunciation(String(correctAnswer || ""), audioUrl)}
                                      disabled={!correctAnswer}
                                      aria-label={`Play pronunciation for ${String(correctAnswer || "word")}`}
                                      title="Play pronunciation"
                                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-lg text-emerald-700 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                                    >
                                      🔊
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <div className="mt-3 grid gap-3 rounded-2xl bg-white/70 p-3 text-sm text-slate-600 sm:grid-cols-2">
                                <p><span className="font-black text-slate-800">Definition:</span> {String(definition || "N/A")}</p>
                                <p><span className="font-black text-slate-800">Pronunciation:</span> {pronunciation || "Not available"}</p>
                                <p className="sm:col-span-2"><span className="font-black text-slate-800">Example:</span> {example || "No example provided."}</p>
                                <p className="sm:col-span-2"><span className="font-black text-slate-800">Example translation:</span> {exampleTranslation || "No translation provided."}</p>
                                {audioUrl && (
                                  <audio controls className="mt-1 w-full sm:col-span-2" src={audioUrl}>
                                    Your browser does not support the audio element.
                                  </audio>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </section>
          ) : currentQuestion ? (
            <>
              <div className="mt-6 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-black text-slate-950">
                        Question {currentIndex + 1} / {questions.length}
                      </p>
                      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700">
                        {getTypeMeta(currentQuestion.type).icon} {getTypeMeta(currentQuestion.type).label}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {questions.map((question, index) => {
                      const key = getQuestionKey(question, index);
                      const answered = answers[key] !== undefined && String(answers[key]).trim() !== "";
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => goToQuestion(index)}
                          aria-label={`Question ${index + 1}${answered ? ", answered" : ", unanswered"}`}
                          className={`h-10 min-w-10 cursor-pointer rounded-xl border px-3 text-sm font-black transition hover:shadow-sm ${
                            index === currentIndex
                              ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                              : answered
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-white text-slate-500 hover:border-indigo-300"
                          }`}
                        >
                          {answered ? `${index + 1}✓` : index + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <section key={currentKey} className="mt-4 animate-[fadeIn_180ms_ease-out] rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-6">
                <p className="text-sm font-bold text-slate-400">{getQuestionInstruction(currentQuestion)}</p>
                <h2 className="mt-3 rounded-2xl bg-indigo-50 px-5 py-4 text-2xl font-black leading-tight text-slate-950 ring-1 ring-indigo-100 sm:text-3xl">
                  {getQuestionPrompt(currentQuestion) || "No question text available"}
                </h2>

                {currentQuestion.type === "multiple_choice" && (
                  <div className="mt-6 grid gap-3 md:grid-cols-2">
                    {(currentQuestion.options ?? currentQuestion.choices ?? []).map((option, optionIndex) => {
                      const selected = answers[currentKey] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setAnswer(option)}
                          className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition hover:border-indigo-400 hover:shadow-sm ${
                            selected ? "border-indigo-500 bg-indigo-50 text-indigo-900 shadow-sm" : "border-slate-200 text-slate-700"
                          }`}
                        >
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${selected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                            {selected ? "✓" : optionLabels[optionIndex]}
                          </span>
                          <span>
                            {optionLabels[optionIndex]}. {option}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQuestion.type === "written" && (
                  <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50 p-4">
                    <p className="text-xs font-bold uppercase text-indigo-500">Definition</p>
                    <p className="mt-2 text-lg font-bold text-slate-900">{currentQuestion.definition ?? currentQuestion.promptDefinition ?? currentQuestion.prompt}</p>
                    <input
                      value={String(answers[currentKey] ?? "")}
                      onChange={(event) => setAnswer(event.target.value)}
                      placeholder="Type your answer..."
                      className="mt-4 w-full rounded-2xl border border-indigo-200 bg-white px-5 py-3 font-semibold outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                      autoFocus
                    />
                  </div>
                )}

                {currentQuestion.type === "true_false" && (
                  <div className="mt-6 grid gap-3 md:grid-cols-2">
                    {[true, false].map((value) => {
                      const selected = answers[currentKey] === value;
                      return (
                        <button
                          key={String(value)}
                          type="button"
                          onClick={() => setAnswer(value)}
                          className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-black transition hover:border-indigo-400 hover:shadow-sm ${
                            selected ? "border-indigo-500 bg-indigo-50 text-indigo-900 shadow-sm" : "border-slate-200 text-slate-700"
                          }`}
                        >
                          <span className={`flex h-7 w-7 items-center justify-center rounded-full border ${selected ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300"}`}>
                            {selected ? "✓" : ""}
                          </span>
                          {value ? "True" : "False"}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-indigo-100 bg-white/95 px-4 py-4 shadow-[0_-12px_30px_rgba(79,70,229,0.08)] backdrop-blur">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToQuestion(currentIndex - 1)}
                    disabled={currentIndex === 0}
                    className="rounded-2xl border border-indigo-200 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {currentIndex === questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setShowSubmitConfirm(true)}
                      disabled={answeredCount === 0}
                      className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {unansweredCount > 0 ? `Submit (${unansweredCount} unanswered)` : "Submit"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goToQuestion(currentIndex + 1)}
                      className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700"
                    >
                      Next
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
              <h2 className="text-2xl font-black text-slate-900">No questions available</h2>
              <p className="mt-2 text-slate-500">Please add more terms to this study set before starting a test.</p>
            </div>
          )}

          {showSubmitConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-indigo-950/50 p-4 backdrop-blur-sm">
              <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
                <h2 className="text-2xl font-black text-slate-950">Submit Test?</h2>
                <p className="mt-3 text-slate-600">
                  You still have <span className="font-black text-slate-950">{unansweredCount}</span> unanswered question{unansweredCount === 1 ? "" : "s"}.
                </p>
                <p className="mt-1 text-sm text-slate-500">Continue submitting your test?</p>
                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSubmitConfirm(false)}
                    className="rounded-2xl border border-indigo-200 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:border-indigo-400 hover:bg-indigo-50"
                  >
                    Cancel
                  </button>
                  <button type="button" onClick={submit} className="rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-700">
                    Submit
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}