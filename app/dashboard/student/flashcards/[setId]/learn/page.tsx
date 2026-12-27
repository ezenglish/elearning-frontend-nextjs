"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Volume2, X } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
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
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Học theo câu hỏi" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Đang tải...</span>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={() => setRetryKey((key) => key + 1)} />
      ) : !question ? (
        <div className="soft-card p-10 text-center">
          <h2 className="text-xl font-bold text-slate-900">Bộ thẻ này chưa có câu hỏi để học</h2>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-primary ui-btn-lg mt-4">
            Về bộ thẻ
          </Link>
        </div>
      ) : isFinished ? (
        <div className="mx-auto max-w-3xl">
          <section className="soft-card p-8 text-center  sm:p-10">
            <p className="text-sm font-bold text-blue-700">Học theo câu hỏi</p>
            <h2 className="mt-3 text-4xl font-bold text-slate-900">Đã học xong</h2>
            <p className="mt-2 text-slate-500">Bạn đã hoàn thành {studySet?.title ?? "bộ thẻ"} này.</p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-blue-50 p-5">
                <p className="text-sm font-bold text-blue-700">Số câu đúng</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {correctCount}/{answeredCount || totalQuestions}
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-5">
                <p className="text-sm font-bold text-emerald-700">Tỉ lệ đúng</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0}%</p>
              </div>
              <div className="rounded-2xl bg-blue-50 p-5">
                <p className="text-sm font-bold text-blue-700">Thời gian</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{formatDuration(elapsedSeconds)}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-outline ui-btn-lg">
                Về bộ thẻ
              </Link>
              <button type="button" onClick={restart} className="ui-btn ui-btn-primary ui-btn-lg">
                Học lại
              </button>
            </div>
          </section>
        </div>
      ) : (
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="soft-card p-4  sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <Link href={`/dashboard/student/flashcards/${setId}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Về bộ thẻ
                </Link>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">{studySet?.title ?? "Bộ thẻ"}</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">
                  {studySet?.total_terms ?? totalQuestions} từ
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-sm font-bold text-slate-900">
                  Câu {visibleQuestionNumber} / {totalQuestions || "?"}
                </p>
                <p className="mt-1 hidden text-sm text-slate-600 md:block">Phím 1-4 để chọn, Enter để tiếp tục</p>
              </div>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${result ? Math.round((visibleQuestionNumber / totalQuestions) * 100) : progressPercent}%` }} />
            </div>
          </div>

          <section className="soft-card p-6  transition-all duration-300 sm:p-8">
            <div className="text-center">
              <p className="text-sm font-bold text-blue-700">Chọn nghĩa đúng của từ</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">{vocabularyTerm}</h2>
                {partOfSpeech && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{partOfSpeech}</span>}
                <button
                  type="button"
                  onClick={playPronunciation}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-lg text-blue-700 transition hover:bg-blue-100"
                  aria-label="Nghe phát âm"
                >
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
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
                          ? "border-red-400 bg-red-50 shadow-sm"
                          : isSelected
                            ? "border-blue-300 bg-blue-50"
                            : "border-slate-200 bg-white hover:border-blue-300"
                    } disabled:cursor-default`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                        shouldShowCorrect
                          ? "bg-emerald-700 text-white"
                          : shouldShowIncorrect
                            ? "bg-red-600 text-white"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {shouldShowCorrect ? <Check className="h-5 w-5" aria-label="Đáp án đúng" /> : shouldShowIncorrect ? <X className="h-5 w-5" aria-label="Bạn chọn sai" /> : optionLabels[index]}
                    </span>
                    <span className="text-sm font-semibold text-slate-800">{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-5">
              <button type="button" disabled={Boolean(result)} onClick={skipQuestion} className="min-h-11 px-3 text-sm font-bold text-slate-700 transition hover:text-primary-hover disabled:cursor-not-allowed disabled:opacity-40">
                Bỏ qua
              </button>
              {result && (
                <button type="button" onClick={goNext} className="ui-btn ui-btn-primary ui-btn-lg">
                  Tiếp tục
                </button>
              )}
            </div>
          </section>

          {result && (
            <section className={`rounded-2xl p-6 ${isCorrect ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-red-50 ring-1 ring-red-200"}`}>
              <p className={`text-xl font-bold ${isCorrect ? "text-emerald-700" : "text-red-700"}`}>{isCorrect ? "Chính xác" : "Chưa đúng"}</p>
              <div className="mt-4 rounded-2xl bg-white/80 p-4">
                <p className="text-xs font-bold text-slate-500">Giải thích</p>
                <p className="mt-2 text-lg font-bold text-slate-900">
                  {prompt} {partOfSpeech && <span className="text-sm text-slate-500">({partOfSpeech})</span>}
                </p>
                <p className="mt-1 text-base font-bold text-slate-700">{correctAnswer}</p>
                {example && (
                  <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-bold text-slate-500">Ví dụ</p>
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
