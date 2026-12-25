"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";
import { AnswerResult, Flashcard, LearnQuestion, StudySet } from "@/types/flashcard";

type PageProps = {
  params: Promise<{ setId: string }>;
};

const optionLabels = ["A", "B", "C", "D"];
const fallbackDistractors = ["hội nghị", "hóa đơn", "khó khăn", "kế hoạch", "thị trường", "báo cáo"];

function getTermId(question?: LearnQuestion | Flashcard) {
  const item = question as (LearnQuestion & Flashcard) | undefined;
  return item?.termId ?? item?.term_id ?? "";
}

function getPrompt(question?: LearnQuestion | Flashcard) {
  const item = question as (LearnQuestion & Flashcard) | undefined;
  return item?.prompt ?? item?.term ?? "";
}

function getCorrectAnswer(question?: LearnQuestion | Flashcard) {
  return question?.definition ?? "";
}

function getExplanation(question?: LearnQuestion | Flashcard) {
  const item = question as (LearnQuestion & Flashcard) | undefined;
  return item?.explanation ?? item?.example ?? item?.note;
}

function isFlashcard(question: LearnQuestion | Flashcard | undefined): question is Flashcard {
  return Boolean(question && "term_id" in question && "part_of_speech" in question);
}

function getQuestionCard(question: LearnQuestion | Flashcard | undefined, cards: Flashcard[]): Flashcard | undefined {
  if (!question) return undefined;

  const termId = getTermId(question);
  return cards.find((card) => card.term_id === termId || card.term === getPrompt(question)) ?? (isFlashcard(question) ? question : undefined);
}

function getPartOfSpeech(question: LearnQuestion | Flashcard | undefined, cards: Flashcard[]) {
  return getQuestionCard(question, cards)?.part_of_speech;
}

function getPronunciation(question: LearnQuestion | Flashcard | undefined, cards: Flashcard[]) {
  return getQuestionCard(question, cards)?.pronunciation;
}

function getAudioUrl(question: LearnQuestion | Flashcard | undefined, cards: Flashcard[]) {
  return getQuestionCard(question, cards)?.audio_url;
}

function getExample(question: LearnQuestion | Flashcard | undefined, cards: Flashcard[]) {
  return getQuestionCard(question, cards)?.example;
}

function getExampleTranslation(question: LearnQuestion | Flashcard | undefined, cards: Flashcard[]) {
  return getQuestionCard(question, cards)?.example_translation;
}

function getOptions(question: LearnQuestion | Flashcard | undefined, cards: Flashcard[]) {
  const explicitOptions = "options" in (question ?? {}) ? (question as LearnQuestion).options : undefined;
  const choices = "choices" in (question ?? {}) ? (question as LearnQuestion).choices : undefined;
  const definition = question?.definition ?? "";
  const baseOptions = explicitOptions?.length ? explicitOptions : choices?.length ? choices : [];

  const options = Array.from(new Set([...baseOptions, definition].filter(Boolean)));

  const wrongDefinitions = cards
    .filter((card) => card.definition && card.definition !== definition)
    .map((card) => card.definition);

  for (const option of wrongDefinitions) {
    if (options.length >= 4) break;
    if (!options.includes(option)) options.push(option);
  }

  for (const option of fallbackDistractors) {
    if (options.length >= 4) break;
    if (option !== definition && !options.includes(option)) options.push(option);
  }

  return options.slice(0, 4).sort(() => Math.random() - 0.5);
}

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m${seconds.toString().padStart(2, "0")}s`;
}

export default function LearnModePage({ params }: PageProps) {
  const { setId } = use(params);
  const startedAtRef = useRef(Date.now());
  const questionStartedAtRef = useRef(Date.now());
  const [studySet, setStudySet] = useState<StudySet>();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [question, setQuestion] = useState<LearnQuestion | Flashcard>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [result, setResult] = useState<AnswerResult>();
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    async function loadLearnMode() {
      try {
        setIsLoading(true);
        setLoadError("");
        const now = Date.now();
        startedAtRef.current = now;
        questionStartedAtRef.current = now;

        const [start, fallbackCards, details] = await Promise.all([
          flashcardService.startLearnMode(setId).catch(() => undefined),
          flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId)),
          flashcardService.getPublicStudySetDetails(setId).catch(() => undefined),
        ]);

        setStudySet(details);
        setCards(fallbackCards);
        setQuestion(start?.firstQuestion ?? fallbackCards[0]);
      } catch (error) {
        console.error("Failed to start learn mode", error);
        setLoadError(
          getApiErrorMessage(error, "Không thể tải chế độ học. Vui lòng thử lại.")
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadLearnMode();
  }, [setId, retryKey]);

  const options = useMemo(() => getOptions(question, cards), [cards, question]);
  const totalQuestions = cards.length || (question ? 1 : 0);
  const visibleQuestionNumber = Math.min(currentIndex + 1, totalQuestions || currentIndex + 1);
  const progressPercent = totalQuestions ? Math.round((currentIndex / totalQuestions) * 100) : 0;
  const isCorrect = result?.correct ?? result?.isCorrect ?? false;
  const prompt = getPrompt(question);
  const vocabularyTerm = getQuestionCard(question, cards)?.term ?? prompt;
  const partOfSpeech = getPartOfSpeech(question, cards);
  const pronunciation = getPronunciation(question, cards);
  const audioUrl = getAudioUrl(question, cards);
  const example = getExample(question, cards);
  const exampleTranslation = getExampleTranslation(question, cards);
  const correctAnswer = getCorrectAnswer(question);

  const submitAnswer = useCallback(
    async (answer: string) => {
      if (!question || result || isSubmitting) return;

      setSelectedAnswer(answer);
      setIsSubmitting(true);

      try {
        const termId = getTermId(question);
        const responseTime = Date.now() - questionStartedAtRef.current;
        
        const response = termId
          ? await flashcardService.submitLearnAnswer(setId, { termId, answer, responseTime })
          : { correct: answer === question.definition, explanation: getExplanation(question), correctAnswer: question.definition };

        setResult(response);
        setAnsweredCount((count) => count + 1);
        if (response.correct ?? response.isCorrect ?? answer === question.definition) {
          setCorrectCount((count) => count + 1);
        }
      } catch (error) {
        console.error("Failed to submit learn answer", error);
        notify.error(
          getApiErrorMessage(error, "Không thể lưu câu trả lời. Vui lòng thử lại.")
        );
        const fallbackResult = {
          correct: answer === question.definition,
          explanation: getExplanation(question),
          correctAnswer: question.definition,
        };

        setResult(fallbackResult);
        setAnsweredCount((count) => count + 1);
        if (fallbackResult.correct) {
          setCorrectCount((count) => count + 1);
        }
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, question, result, setId],
  );

  const moveToNextQuestion = useCallback(
    (nextQuestion?: LearnQuestion) => {
      const nextIndex = currentIndex + 1;

      if (nextIndex >= totalQuestions) {
        setElapsedSeconds(Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)));
        setIsFinished(true);
        return;
      }

      setQuestion(nextQuestion ?? cards[nextIndex]);
      setCurrentIndex(nextIndex);
      setSelectedAnswer("");
      setResult(undefined);
      questionStartedAtRef.current = Date.now();
    },
    [cards, currentIndex, totalQuestions],
  );

  const goNext = useCallback(() => {
    if (!result) return;
    moveToNextQuestion(result.nextQuestion);
  }, [moveToNextQuestion, result]);

  const skipQuestion = useCallback(() => {
    if (result) return;
    moveToNextQuestion();
  }, [moveToNextQuestion, result]);

  const restart = () => {
    startedAtRef.current = Date.now();
    setCurrentIndex(0);
    setQuestion(cards[0]);
    setSelectedAnswer("");
    setResult(undefined);
    setCorrectCount(0);
    setAnsweredCount(0);
    setElapsedSeconds(0);
    setIsFinished(false);
  };

  const playPronunciation = () => {
    if (audioUrl) {
      new Audio(audioUrl).play().catch((error) => console.error("Failed to play pronunciation audio", error));
      return;
    }

    const textToSpeak = vocabularyTerm || prompt;
    if (typeof window !== "undefined" && "speechSynthesis" in window && textToSpeak) {
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = "en-GB";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;

      if (event.key >= "1" && event.key <= "4" && !result) {
        const option = options[Number(event.key) - 1];
        if (option) void submitAnswer(option);
      }

      if (event.key === "Enter" && result) {
        goNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, options, result, submitAnswer]);

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Learn Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="mx-auto flex max-w-2xl flex-col items-start gap-3 rounded-[2rem] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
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
      ) : !question ? (
        <div className="soft-card p-10 text-center">
          <h1 className="text-xl font-bold text-slate-900">Chưa có câu hỏi để học</h1>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Quay lại Study Set
          </Link>
        </div>
      ) : isFinished ? (
        <div className="mx-auto max-w-3xl">
          <section className="rounded-[2rem] bg-white p-8 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
            <p className="text-sm font-bold uppercase tracking-[0.12em] text-blue-500">Learn Mode Complete</p>
            <h1 className="mt-3 text-4xl font-black text-slate-900">Excellent!</h1>
            <p className="mt-2 text-slate-500">Bạn đã hoàn thành {studySet?.title ?? "study set"} này.</p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-blue-50 p-5">
                <p className="text-sm font-bold text-blue-600">Score</p>
                <p className="mt-2 text-3xl font-black text-slate-900">
                  {correctCount}/{answeredCount || totalQuestions}
                </p>
              </div>
              <div className="rounded-3xl bg-emerald-50 p-5">
                <p className="text-sm font-bold text-emerald-600">Accuracy</p>
                <p className="mt-2 text-3xl font-black text-slate-900">{answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0}%</p>
              </div>
              <div className="rounded-3xl bg-violet-50 p-5">
                <p className="text-sm font-bold text-violet-600">Time</p>
                <p className="mt-2 text-3xl font-black text-slate-900">{formatDuration(elapsedSeconds)}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={`/dashboard/student/flashcards/${setId}`} className="rounded-2xl border border-slate-200 px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300 hover:text-blue-700">
                Continue
              </Link>
              <button type="button" onClick={restart} className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700">
                Restart
              </button>
            </div>
          </section>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="rounded-[1.5rem] bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                  ← Study Set
                </Link>
                <h1 className="mt-1 text-2xl font-black text-slate-900">{studySet?.title ?? "Business Vocabulary"}</h1>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  {studySet?.total_terms ?? totalQuestions} Terms · Learn Mode
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-sm font-black text-slate-900">
                  Question {visibleQuestionNumber} of {totalQuestions || "?"}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-400">Shortcuts: 1-4 answer · Enter continue</p>
              </div>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${result ? Math.round((visibleQuestionNumber / totalQuestions) * 100) : progressPercent}%` }} />
            </div>
          </div>

          <section className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200 transition-all duration-300 sm:p-8">
            <div className="text-center">
              <p className="text-sm font-bold uppercase tracking-[0.12em] text-blue-500">Choose the correct meaning</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <h2 className="text-3xl font-black text-slate-900 sm:text-4xl">{vocabularyTerm}</h2>
                {partOfSpeech && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black text-slate-600">{partOfSpeech}</span>}
                <button
                  type="button"
                  onClick={playPronunciation}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-lg text-blue-600 transition hover:bg-blue-100"
                  aria-label="Play pronunciation"
                >
                  🔊
                </button>
              </div>
              {pronunciation && <p className="mt-2 text-base font-semibold text-slate-500">/{pronunciation.replace(/^\/|\/$/g, "")}/</p>}
            </div>

            <div className="mt-7 grid gap-3">
              {options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                const shouldShowCorrect = Boolean(result) && option === correctAnswer;
                const shouldShowIncorrect = Boolean(result) && isSelected && !isCorrect;

                return (
                  <button
                    key={`${option}-${index}`}
                    type="button"
                    disabled={Boolean(result) || isSubmitting}
                    onClick={() => submitAnswer(option)}
                    className={`flex cursor-pointer items-center gap-4 rounded-2xl border p-4 text-left transition duration-200 ${
                      shouldShowCorrect
                        ? "border-emerald-400 bg-emerald-50 shadow-sm"
                        : shouldShowIncorrect
                          ? "border-rose-400 bg-rose-50 shadow-sm"
                          : isSelected
                            ? "border-blue-300 bg-blue-50"
                            : "border-slate-200 bg-white hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                    } disabled:cursor-default disabled:hover:translate-y-0`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                        shouldShowCorrect
                          ? "bg-emerald-500 text-white"
                          : shouldShowIncorrect
                            ? "bg-rose-500 text-white"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {shouldShowCorrect ? "✓" : shouldShowIncorrect ? "×" : optionLabels[index]}
                    </span>
                    <span className="text-sm font-semibold text-slate-800">{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
              <button type="button" disabled={Boolean(result)} onClick={skipQuestion} className="text-sm font-bold text-slate-400 transition hover:text-slate-600 disabled:cursor-not-allowed disabled:opacity-40">
                Skip
              </button>
              {result && (
                <button type="button" onClick={goNext} className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700">
                  Continue →
                </button>
              )}
            </div>
          </section>

          {result && (
            <section className={`rounded-3xl p-6 ${isCorrect ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-rose-50 ring-1 ring-rose-200"}`}>
              <p className={`text-xl font-black ${isCorrect ? "text-emerald-700" : "text-rose-700"}`}>{isCorrect ? "✓ Correct!" : "× Incorrect"}</p>
              <div className="mt-4 rounded-2xl bg-white/80 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-400">Explanation</p>
                <p className="mt-2 text-lg font-black text-slate-900">
                  {prompt} {partOfSpeech && <span className="text-sm text-slate-500">({partOfSpeech})</span>}
                </p>
                <p className="mt-1 text-base font-bold text-slate-700">{correctAnswer}</p>
                {example && (
                  <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-400">Example</p>
                    <p className="mt-2 text-sm font-medium text-slate-700">{example}</p>
                    {exampleTranslation && <p className="mt-1 text-xs font-medium text-slate-500">&ldquo;{exampleTranslation}&rdquo;</p>}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}