"use client";

import Link from "next/link";
import { FormEvent, use, useEffect, useMemo, useRef, useState } from "react";
import { Lightbulb, Volume2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { StudyFinish, StudyProgress } from "@/components/flashcards/StudyParts";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";
import { AnswerResult, Flashcard, StudySet, TestQuestion } from "@/types/flashcard";

type PageProps = {
  params: Promise<{ setId: string }>;
};

function getTermId(question?: TestQuestion | Flashcard) {
  const item = question as (TestQuestion & Flashcard) | undefined;
  return item?.termId ?? item?.term_id ?? "";
}

function getDefinition(question?: TestQuestion | Flashcard) {
  const item = question as (TestQuestion & Flashcard) | undefined;
  return item?.definition ?? item?.promptDefinition ?? "";
}

function getCorrectTerm(question?: TestQuestion | Flashcard) {
  const item = question as (TestQuestion & Flashcard) | undefined;
  return item?.term ?? item?.prompt ?? "";
}

function getPronunciation(question?: TestQuestion | Flashcard) {
  return (question as Flashcard | undefined)?.pronunciation ?? "";
}

function getPartOfSpeech(question?: TestQuestion | Flashcard) {
  return (question as Flashcard | undefined)?.part_of_speech ?? "";
}

function getExample(question?: TestQuestion | Flashcard) {
  return (question as Flashcard | undefined)?.example ?? "";
}

function getExampleTranslation(question?: TestQuestion | Flashcard) {
  return (question as Flashcard | undefined)?.example_translation ?? "";
}

function getAudioUrl(question?: TestQuestion | Flashcard) {
  return (question as Flashcard | undefined)?.audio_url ?? "";
}

function normalizeAnswer(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'`()[\]{}]/g, "")
    .replace(/\s+/g, " ");
}

function buildHint(term: string) {
  const cleanTerm = term.trim();
  if (!cleanTerm) return "";
  return cleanTerm
    .split("")
    .map((char, index) => {
      if (char === " " || char === "-") return char;
      return index === 0 || index === cleanTerm.length - 1 ? char : "_";
    })
    .join(" ");
}

export default function WriteModePage({ params }: PageProps) {
  const { setId } = use(params);
  const questionStartedAtRef = useRef(Date.now());
  const [studySet, setStudySet] = useState<StudySet>();
  const [question, setQuestion] = useState<TestQuestion | Flashcard>();
  const [fallbackCards, setFallbackCards] = useState<Flashcard[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<AnswerResult>();
  const [isLoading, setIsLoading] = useState(true);
  const [correctCount, setCorrectCount] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [shakeInput, setShakeInput] = useState(false);
  const [showIncorrectAnswer, setShowIncorrectAnswer] = useState(false);
  const [currentQuestionFailed, setCurrentQuestionFailed] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const totalQuestions = fallbackCards.length || studySet?.total_terms || 1;
  const answeredCount = correctCount + incorrectCount;
  const currentQuestionNumber = fallbackCards.length ? Math.min(cardIndex + 1, totalQuestions) : Math.min(answeredCount + 1, totalQuestions);
  const accuracy = answeredCount ? Math.round((correctCount / answeredCount) * 100) : 0;
  const progressPercent = fallbackCards.length ? Math.min(100, Math.round((cardIndex / totalQuestions) * 100)) : Math.min(100, Math.round((answeredCount / totalQuestions) * 100));
  const correctTerm = getCorrectTerm(question);
  const definition = getDefinition(question);
  const pronunciation = getPronunciation(question);
  const partOfSpeech = getPartOfSpeech(question);
  const example = getExample(question);
  const exampleTranslation = getExampleTranslation(question);
  const isCorrect = result?.correct ?? result?.isCorrect ?? false;
  const hint = useMemo(() => buildHint(correctTerm), [correctTerm]);

  const playPronunciation = (item = question) => {
    const term = getCorrectTerm(item);
    const audioUrl = getAudioUrl(item);

    if (audioUrl) {
      new Audio(audioUrl).play();
      return;
    }

    if (term && typeof window !== "undefined" && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(term);
      utterance.lang = "en-GB";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  const loadQuestion = async (cardsOverride?: Flashcard[], indexOverride = cardIndex) => {
    try {
      setIsLoading(true);
      questionStartedAtRef.current = Date.now();
      if (cardsOverride?.length) {
        setQuestion(cardsOverride[indexOverride]);
        return;
      }

      const data = await flashcardService.getWriteQuestion(setId);
      setQuestion(data);
    } catch (error) {
      console.error("Failed to load write question", error);
      const cards = fallbackCards.length ? fallbackCards : await flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId));
      setFallbackCards(cards);
      setQuestion(cards[indexOverride]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    async function initialize() {
      try {
        setIsLoading(true);
        const [set, cards] = await Promise.all([
          flashcardService.getPublicStudySetDetails(setId).catch(() => undefined),
          flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId).catch(() => [])),
        ]);

        setStudySet(set);
        setFallbackCards(cards);

        if (cards.length) {
          setQuestion(cards[0]);
        } else {
          await loadQuestion();
        }
      } catch (error) {
        console.error("Failed to initialize write mode", error);
        notify.error(
          getApiErrorMessage(error, "Không thể tải chế độ luyện viết. Vui lòng thử lại.")
        );
      } finally {
        setIsLoading(false);
      }
    }

    initialize();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setId]);

  useEffect(() => {
    if (!isCorrect) {
      inputRef.current?.focus();
    }
  }, [question, result, isCorrect]);

  const submit = async () => {
    if (!question || !answer.trim() || isCorrect) return;

    const normalizedUserAnswer = normalizeAnswer(answer);
    const normalizedCorrectAnswer = normalizeAnswer(correctTerm);
    const localCorrect = normalizedUserAnswer === normalizedCorrectAnswer;
    const termId = getTermId(question);
    const responseTime = Date.now() - questionStartedAtRef.current;

    try {
      const response = termId
        ? await flashcardService.submitWriteAnswer(setId, { termId, answer: answer.trim(), responseTime })
        : { correct: localCorrect, correctAnswer: correctTerm };

      const serverCorrect = response.correct ?? response.isCorrect;
      const finalResult = {
        ...response,
        correct: typeof serverCorrect === "boolean" ? serverCorrect || localCorrect : localCorrect,
        correctAnswer: response.correctAnswer ?? correctTerm,
      };

      setResult(finalResult);
      if (finalResult.correct) {
        if (!currentQuestionFailed) {
          setCorrectCount((count) => count + 1);
        }
        playPronunciation(question);
      } else {
        if (!currentQuestionFailed) {
          setIncorrectCount((count) => count + 1);
          setCurrentQuestionFailed(true);
        }
        setShowHint(true);
        setShowIncorrectAnswer(false);
        setShakeInput(true);
        window.setTimeout(() => setShakeInput(false), 450);
      }
    } catch (error) {
      console.error("Failed to submit write answer", error);
      notify.error(
        getApiErrorMessage(error, "Không thể lưu câu trả lời. Vui lòng thử lại.")
      );
      setResult({ correct: localCorrect, correctAnswer: correctTerm });
      if (localCorrect) {
        if (!currentQuestionFailed) {
          setCorrectCount((count) => count + 1);
        }
        playPronunciation(question);
      } else {
        if (!currentQuestionFailed) {
          setIncorrectCount((count) => count + 1);
          setCurrentQuestionFailed(true);
        }
        setShowHint(true);
        setShowIncorrectAnswer(false);
        setShakeInput(true);
        window.setTimeout(() => setShakeInput(false), 450);
      }
    }
  };

  const completeIfDone = (nextIndex: number) => {
    if (fallbackCards.length && nextIndex >= fallbackCards.length) {
      setIsCompleted(true);
      setQuestion(undefined);
      return true;
    }
    return false;
  };

  const next = async () => {
    const nextIndex = cardIndex + 1;
    setAnswer("");
    setResult(undefined);
    setShowHint(false);
    setShowIncorrectAnswer(false);
    setCurrentQuestionFailed(false);

    if (completeIfDone(nextIndex)) return;

    if (fallbackCards.length) {
      setCardIndex(nextIndex);
      setQuestion(fallbackCards[nextIndex]);
      questionStartedAtRef.current = Date.now();
      return;
    }

    await loadQuestion();
  };

  const skip = async () => {
    if (isCorrect) return;
    if (!currentQuestionFailed) {
      setIncorrectCount((count) => count + 1);
    }
    await next();
  };

  const restart = () => {
    setCardIndex(0);
    setAnswer("");
    setResult(undefined);
    setCorrectCount(0);
    setIncorrectCount(0);
    setShowHint(false);
    setShowIncorrectAnswer(false);
    setCurrentQuestionFailed(false);
    setIsCompleted(false);
    setQuestion(fallbackCards[0]);
    questionStartedAtRef.current = Date.now();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isCorrect) {
      next();
      return;
    }
    submit();
  };

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Viết từ theo nghĩa"
      subtitle={studySet?.title || "Đọc nghĩa và gõ đúng từ tiếng Anh."}
      back={{ label: "Về bộ thẻ", href: `/dashboard/student/flashcards/${setId}` }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      {isLoading ? (
        <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Đang tải...</span>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : isCompleted ? (
        <StudyFinish
          title="Đã viết xong"
          facts={[
            ["Tỉ lệ đúng", `${accuracy}%`],
            ["Đúng", correctCount],
            ["Sai", incorrectCount],
          ]}
        >
          <button type="button" onClick={restart} className="ui-btn ui-btn-primary">
            Viết lại từ đầu
          </button>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-outline">
            Về bộ thẻ
          </Link>
        </StudyFinish>
      ) : !question ? (
        <div className="soft-card p-10 text-center">
          <h2 className="text-xl font-bold text-slate-900">Bộ thẻ này chưa có từ để viết</h2>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-primary ui-btn-lg mt-4">
            Về bộ thẻ
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-[760px] space-y-4">
          <StudyProgress label={`Câu ${currentQuestionNumber}/${totalQuestions}`} value={progressPercent} />

          <section className="soft-card p-5 sm:p-6">
            <p className="text-sm text-slate-600">Nghĩa</p>
            <h2 className="mt-1 break-words text-[1.75rem] font-bold leading-9 text-slate-900">{definition || "Chưa có nghĩa"}</h2>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-900" htmlFor="write-answer">
                  Câu trả lời
                </label>
                <input
                  ref={inputRef}
                  id="write-answer"
                  value={answer}
                  disabled={isCorrect}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder={currentQuestionFailed ? "Thử lại" : "Gõ từ tiếng Anh"}
                  className={`ui-field ${
                    result ? (isCorrect ? "!border-emerald-700 !bg-emerald-50" : "!border-red-700") : ""
                  } ${shakeInput ? "animate-pulse" : ""}`}
                />
              </div>

              {showHint ? (
                <p className="rounded-xl bg-primary-light p-4 text-slate-900">
                  <span className="font-semibold">Gợi ý:</span> {hint} ({correctTerm.length || 0} ký tự)
                </p>
              ) : null}

              {isCorrect ? null : (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button type="submit" disabled={!answer.trim()} className="ui-btn ui-btn-primary">
                    {currentQuestionFailed ? "Thử lại" : "Kiểm tra"}
                  </button>
                  <button type="button" onClick={() => setShowHint((value) => !value)} className="ui-btn ui-btn-outline">
                    <Lightbulb className="h-5 w-5" aria-hidden="true" />
                    {showHint ? "Ẩn gợi ý" : "Gợi ý"}
                  </button>
                  <button type="button" onClick={skip} className="ui-btn ui-btn-ghost">
                    Bỏ qua
                  </button>
                </div>
              )}
            </form>
          </section>

          {result ? (
            <section className="soft-card p-5 sm:p-6">
              <p className={`font-bold ${isCorrect ? "text-emerald-700" : "text-red-700"}`}>
                {isCorrect ? "Chính xác" : "Chưa đúng, thử lại nhé"}
              </p>

              {isCorrect || showIncorrectAnswer ? (
                <div className="mt-2 flex items-center gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-xl font-bold text-slate-900">{result.correctAnswer ?? correctTerm}</p>
                    <p className="text-sm text-slate-600">
                      {[pronunciation && `/${pronunciation.replace(/^\/|\/$/g, "")}/`, partOfSpeech].filter(Boolean).join(" ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => playPronunciation(question)}
                    className="ui-btn ui-btn-outline ui-btn-icon shrink-0"
                    aria-label={`Nghe phát âm ${result.correctAnswer ?? correctTerm}`}
                  >
                    <Volume2 className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}

              {/* The example contains the word, so it waits until the answer may be seen. */}
              {example && (isCorrect || showIncorrectAnswer) ? (
                <p className="mt-3 rounded-xl bg-slate-50 p-4 text-slate-900">
                  {example}
                  {exampleTranslation ? <span className="mt-1 block text-sm text-slate-600">{exampleTranslation}</span> : null}
                </p>
              ) : null}

              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                {isCorrect ? null : (
                  <button type="button" onClick={() => setShowIncorrectAnswer((value) => !value)} className="ui-btn ui-btn-outline">
                    {showIncorrectAnswer ? "Ẩn đáp án" : "Xem đáp án"}
                  </button>
                )}
                <button type="button" onClick={next} className={`ui-btn ${isCorrect ? "ui-btn-primary" : "ui-btn-ghost"}`}>
                  {isCorrect ? "Tiếp tục" : "Bỏ qua câu này"}
                </button>
              </div>
            </section>
          ) : null}

          <dl className="soft-card flex flex-wrap gap-x-8 gap-y-3 p-5 sm:p-6">
            {[
              ["Đúng", correctCount],
              ["Sai", incorrectCount],
              ["Tỉ lệ đúng", `${accuracy}%`],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="text-[1.375rem] font-bold leading-8 tabular-nums text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </DashboardLayout>
  );
}
