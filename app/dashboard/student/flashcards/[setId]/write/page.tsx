"use client";

import Link from "next/link";
import { FormEvent, use, useEffect, useMemo, useRef, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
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
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Write Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : isCompleted ? (
        <div className="mx-auto max-w-3xl">
          <section className="rounded-[2rem] bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
            <div className="text-6xl">🎉</div>
            <h1 className="mt-4 text-4xl font-black text-slate-900">Completed!</h1>
            <p className="mt-2 text-sm text-slate-500">Bạn đã hoàn thành Write Mode của bộ từ này.</p>

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-blue-50 p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-blue-500">Accuracy</p>
                <p className="mt-2 text-3xl font-black text-blue-700">{accuracy}%</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-emerald-500">Correct</p>
                <p className="mt-2 text-3xl font-black text-emerald-700">{correctCount}</p>
              </div>
              <div className="rounded-2xl bg-rose-50 p-5">
                <p className="text-xs font-bold uppercase tracking-wide text-rose-500">Incorrect</p>
                <p className="mt-2 text-3xl font-black text-rose-700">{incorrectCount}</p>
              </div>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button type="button" onClick={restart} className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700">
                Restart
              </button>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="rounded-2xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
                Back to Study Set
              </Link>
            </div>
          </section>
        </div>
      ) : !question ? (
        <div className="soft-card p-10 text-center">
          <h1 className="text-xl font-bold text-slate-900">Chưa có câu hỏi Write Mode</h1>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Quay lại Study Set
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                ← Study Set Detail
              </Link>
              <p className="mt-3 text-sm font-bold uppercase tracking-[0.18em] text-blue-500">{studySet?.title || "Business Vocabulary"}</p>
              <h1 className="mt-1 text-3xl font-black text-slate-900">Write Mode</h1>
              <p className="mt-1 text-sm text-slate-500">Nhìn definition và nhập đúng term.</p>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-3xl bg-white p-3 text-center shadow-sm ring-1 ring-slate-200">
              <div className="rounded-2xl bg-emerald-50 px-4 py-3">
                <p className="text-[10px] font-bold uppercase text-emerald-500">Correct</p>
                <p className="text-xl font-black text-emerald-700">{correctCount}</p>
              </div>
              <div className="rounded-2xl bg-rose-50 px-4 py-3">
                <p className="text-[10px] font-bold uppercase text-rose-500">Incorrect</p>
                <p className="text-xl font-black text-rose-700">{incorrectCount}</p>
              </div>
              <div className="rounded-2xl bg-blue-50 px-4 py-3">
                <p className="text-[10px] font-bold uppercase text-blue-500">Accuracy</p>
                <p className="text-xl font-black text-blue-700">{accuracy}%</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <div className="flex items-center justify-between text-sm font-bold text-slate-700">
              <span>
                Question {currentQuestionNumber} / {totalQuestions}
              </span>
              <span>{progressPercent}%</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-500" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          <section className={`rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200 transition ${result ? (isCorrect ? "ring-emerald-200" : "ring-rose-200") : ""}`}>
            <div className="rounded-3xl bg-slate-50 p-5">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-500">Write the correct English word</p>
              <p className="mt-4 text-sm font-bold text-slate-500">Definition</p>
              <h2 className="mt-2 text-2xl font-black leading-tight text-slate-900">“{definition || "No definition available"}”</h2>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-sm font-bold text-slate-700" htmlFor="write-answer">
                    Type your answer
                  </label>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">{correctTerm.length || 0} letters</span>
                </div>
                <input
                  ref={inputRef}
                  id="write-answer"
                  value={answer}
                  disabled={isCorrect}
                  onChange={(event) => setAnswer(event.target.value)}
                  placeholder={currentQuestionFailed ? "Try again..." : "Type the correct term..."}
                  className={`mt-2 w-full max-w-2xl rounded-2xl border px-5 py-4 text-lg font-semibold text-slate-900 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50 md:w-2/3 ${
                    result && isCorrect ? "border-emerald-300 bg-emerald-50" : result ? "border-rose-300 bg-rose-50" : "border-slate-200"
                  } ${shakeInput ? "animate-pulse" : ""}`}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowHint((value) => !value)}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                >
                  Hint
                </button>
                <button
                  type="button"
                  onClick={skip}
                  disabled={isCorrect}
                  className="rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Skip
                </button>
                <button
                  type="submit"
                  disabled={!answer.trim() && !isCorrect}
                  className="min-w-44 rounded-2xl bg-blue-600 px-8 py-4 text-base font-black text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCorrect ? "Continue →" : currentQuestionFailed ? "Try Again" : "Submit"}
                </button>
              </div>

              {showHint && (
                <div className="rounded-2xl bg-amber-50 p-4 text-sm font-bold text-amber-700 ring-1 ring-amber-100">
                  Hint: <span className="tracking-[0.2em]">{hint}</span>
                </div>
              )}
            </form>
          </section>

          {result && (
            <section className={`rounded-3xl p-6 transition ${isCorrect ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-rose-50 ring-1 ring-rose-200"}`}>
              <p className={`text-2xl font-black ${isCorrect ? "text-emerald-700" : "text-rose-700"}`}>
                {isCorrect ? "✓ Correct!" : "✗ Incorrect — Try again"}
              </p>

              {!isCorrect && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <p className="text-sm font-bold uppercase tracking-wide text-rose-500">Correct Answer</p>
                  <button
                    type="button"
                    onClick={() => setShowIncorrectAnswer((value) => !value)}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-slate-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={showIncorrectAnswer ? "Ẩn đáp án đúng" : "Xem đáp án đúng"}
                    title={showIncorrectAnswer ? "Ẩn đáp án đúng" : "Xem đáp án đúng"}
                  >
                    {showIncorrectAnswer ? "🙈 Hide" : "👁 View"}
                  </button>
                </div>
              )}

              {(isCorrect || showIncorrectAnswer) ? (
                <>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <p className="text-3xl font-black text-slate-900">{result.correctAnswer ?? correctTerm}</p>
                    <button
                      type="button"
                      onClick={() => playPronunciation(question)}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-lg shadow-sm ring-1 ring-slate-200 transition hover:bg-blue-50"
                      aria-label={`Nghe phát âm ${result.correctAnswer ?? correctTerm}`}
                      title="Nghe phát âm"
                    >
                      🔊
                    </button>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-2 text-sm">
                    {pronunciation && <span className="rounded-full bg-white px-3 py-1 font-bold text-slate-600">/{pronunciation.replace(/^\/|\/$/g, "")}/</span>}
                    {partOfSpeech && <span className="rounded-full bg-white px-3 py-1 font-bold text-indigo-600">{partOfSpeech}</span>}
                  </div>
                </>
              ) : (
                <div className="mt-3 rounded-2xl bg-white/70 p-4 text-sm font-bold text-slate-500 ring-1 ring-white">
                  Đáp án đúng đang được ẩn. Nhấn 👁 View để xem lại.
                </div>
              )}

              <p className="mt-4 text-sm font-bold text-slate-500">Definition</p>
              <p className="mt-1 text-base font-semibold text-slate-800">{definition}</p>

              {example && (
                <div className="mt-4 rounded-2xl bg-white/80 p-4">
                  <p className="text-xs font-black uppercase tracking-wide text-slate-400">Example</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">{example}</p>
                  {exampleTranslation && <p className="mt-2 text-sm font-medium italic text-slate-500">{exampleTranslation}</p>}
                </div>
              )}

              <button type="button" onClick={next} className="mt-5 min-w-44 rounded-2xl bg-slate-900 px-6 py-4 text-base font-black text-white transition hover:bg-slate-800">
                {isCorrect ? "Continue →" : "Skip this question →"}
              </button>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}