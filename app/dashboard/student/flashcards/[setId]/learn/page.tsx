"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Volume2 } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { StudyFinish, StudyProgress } from "@/components/flashcards/StudyParts";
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
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Học theo câu hỏi"
      subtitle={studySet?.title}
      back={{ label: "Về bộ thẻ", href: `/dashboard/student/flashcards/${setId}` }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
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
        <StudyFinish
          title="Đã học xong"
          facts={[
            ["Số câu đúng", `${correctCount}/${answeredCount || totalQuestions}`],
            ["Tỉ lệ đúng", `${answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0}%`],
            ["Thời gian", formatDuration(elapsedSeconds)],
          ]}
        >
          <button type="button" onClick={restart} className="ui-btn ui-btn-primary">
            Học lại
          </button>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-outline">
            Về bộ thẻ
          </Link>
        </StudyFinish>
      ) : (
        <div className="mx-auto max-w-[760px] space-y-4">
          <StudyProgress
            label={`Câu ${visibleQuestionNumber}/${totalQuestions || "?"}`}
            value={result ? Math.round((visibleQuestionNumber / totalQuestions) * 100) : progressPercent}
          />

          <section className="soft-card p-5 sm:p-6">
            <p className="text-sm text-slate-600">Chọn nghĩa đúng của từ</p>
            <div className="mt-2 flex items-center gap-3">
              <h2 className="min-w-0 break-words text-[1.75rem] font-bold leading-9 text-slate-900">{vocabularyTerm}</h2>
              <button type="button" onClick={playPronunciation} className="ui-btn ui-btn-outline ui-btn-icon shrink-0" aria-label="Nghe phát âm">
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {pronunciation || partOfSpeech ? (
              <p className="mt-1 text-slate-600">
                {[pronunciation && `/${pronunciation.replace(/^\/|\/$/g, "")}/`, partOfSpeech].filter(Boolean).join(" ")}
              </p>
            ) : null}

            <div className="mt-5 grid gap-2.5">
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
                    className={`focus-ring flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-left text-slate-900 transition-colors ${
                      shouldShowCorrect
                        ? "border-emerald-700 bg-emerald-50"
                        : shouldShowIncorrect
                          ? "border-red-700 bg-red-50"
                          : isSelected
                            ? "border-primary bg-primary-light"
                            : "border-border bg-white enabled:hover:border-primary"
                    } disabled:cursor-default`}
                  >
                    <span className="font-semibold text-slate-600">{optionLabels[index]}</span>
                    <span className="min-w-0 flex-1 break-words">{option}</span>
                    {shouldShowCorrect ? <span className="text-sm font-semibold text-emerald-700">Đáp án đúng</span> : null}
                    {shouldShowIncorrect ? <span className="text-sm font-semibold text-red-700">Bạn chọn</span> : null}
                  </button>
                );
              })}
            </div>

            {result ? (
              <div className="mt-5 rounded-xl bg-primary-light p-5">
                <p className="text-sm font-semibold text-primary-hover">{isCorrect ? "Chính xác" : "Giải thích"}</p>
                <p className="mt-1 text-slate-900">
                  <span className="font-semibold">{prompt}</span>
                  {partOfSpeech ? ` (${partOfSpeech})` : ""}: {correctAnswer}
                </p>
                {example ? (
                  <p className="mt-2 text-sm text-slate-600">
                    {example}
                    {exampleTranslation ? <span className="mt-0.5 block">{exampleTranslation}</span> : null}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="mt-5 flex justify-end">
              {result ? (
                <button type="button" onClick={goNext} className="ui-btn ui-btn-primary w-full sm:w-auto">
                  Tiếp tục
                </button>
              ) : (
                <button type="button" onClick={skipQuestion} className="ui-btn ui-btn-ghost">
                  Bỏ qua
                </button>
              )}
            </div>
          </section>
          <p className="hidden text-center text-sm text-slate-600 md:block">Phím 1 đến 4 để chọn, Enter để tiếp tục</p>
        </div>
      )}
    </DashboardLayout>
  );
}
