"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, ChevronDown, Volume2, X } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  if (type === "multiple_choice") return { label: "Trắc nghiệm", fullLabel: "Trắc nghiệm" };
  if (type === "written") return { label: "Tự viết", fullLabel: "Tự viết" };
  return { label: "Đúng/Sai", fullLabel: "Đúng hay sai" };
}

function getQuestionText(question: TestQuestion) {
  return question.questionText ?? question.question_text ?? question.prompt ?? "";
}

function getQuestionInstruction(question: TestQuestion) {
  if (question.type === "multiple_choice") return "Chọn từ tiếng Anh đúng";
  if (question.type === "written") return "Viết từ tiếng Anh";
  return "Câu sau đúng hay sai?";
}

function getQuestionPrompt(question: TestQuestion) {
  const questionText = getQuestionText(question);
  if (question.type === "multiple_choice") return questionText || question.definition || question.term || "";
  if (question.type === "written") return questionText || question.definition || question.promptDefinition || "";
  const definition = question.promptDefinition ?? question.definition ?? questionText;
  if (definition) return `"${question.term ?? questionText ?? "Từ này"}" có nghĩa là "${definition}".`;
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
    return { text: "Rất tốt", advice: "Bạn đã nắm chắc bộ từ này." };
  }
  if (accuracy >= 70) {
    return { text: "Làm tốt lắm", advice: "Ôn lại vài từ nữa là thuộc cả bộ." };
  }
  if (accuracy >= 50) {
    return { text: "Khá ổn", advice: "Hãy ôn lại các câu sai để nhớ chắc hơn." };
  }
  return { text: "Cần luyện thêm", advice: "Hãy học lại bộ thẻ rồi kiểm tra lần nữa." };
}

function getSpeedLabel(totalSeconds: number, totalQuestions: number) {
  if (!totalQuestions) return "Chưa có dữ liệu thời gian";
  const secondsPerQuestion = totalSeconds / totalQuestions;
  if (secondsPerQuestion <= 8) return "Tốc độ nhanh";
  if (secondsPerQuestion <= 18) return "Tốc độ vừa";
  return "Tốc độ chậm";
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
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Kiểm tra" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Đang tải...</span>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={() => setRetryKey((key) => key + 1)} />
      ) : (
        <div className="mx-auto max-w-5xl pb-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Về bộ thẻ
                </Link>
              <p className="mt-4 text-sm font-bold text-slate-500">{termCount !== undefined ? `Bộ thẻ có ${termCount} từ` : ""}</p>
              <h2 className="mt-1 text-3xl font-bold text-slate-950">Bài kiểm tra</h2>
              <p className="mt-1 text-sm text-slate-500">Gồm câu trắc nghiệm, tự viết và đúng/sai.</p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:min-w-72">
              <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-blue-100">
                <p className="text-xs font-bold text-blue-700">Đã trả lời</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  {answeredCount} / {questions.length}
                </p>
                <p className="mt-1 text-sm font-bold text-slate-500">{progressPercent}%</p>
                <div className="mt-2 h-2 rounded-full bg-blue-50">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
              <div className="soft-card px-4 py-3">
                <p className="text-sm text-slate-600">Thời gian</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{formatTime(elapsedSeconds)}</p>
              </div>
            </div>
          </div>

          {result ? (
            <section className="mt-6 space-y-5">
              <div className="overflow-hidden soft-card ">
                <div className="p-5 sm:p-6">
                  <h2 className="text-2xl font-bold text-slate-900">{accuracyMeta.text}</h2>
                  <p className="mt-1 text-slate-600">
                    Bạn đúng {resultCorrectCount}/{questions.length} câu. {accuracyMeta.advice}
                  </p>

                  <div className="mt-6 grid gap-6 lg:grid-cols-[auto_1fr] lg:gap-12">
                    <div>
                      <p className="text-6xl font-bold tracking-tight text-primary">{resultAccuracy}%</p>
                      <p className="mt-2 text-slate-600">
                        Làm trong {formatTime(elapsedSeconds)}. {speedLabel}.
                      </p>
                    </div>
                    <div className="space-y-4">
                      {typeStats.map(({ type, correct, total }) => (
                        <div key={type}>
                          <p className="mb-1.5 flex justify-between gap-3 text-sm">
                            <span className="font-semibold text-slate-900">{getTypeMeta(type).fullLabel}</span>
                            <span className="tabular-nums text-slate-600">
                              Đúng {correct}/{total} câu
                            </span>
                          </p>
                          <Progress value={total ? (correct / total) * 100 : 0} aria-label={getTypeMeta(type).fullLabel} />
                        </div>
                      ))}
                      <p className="text-sm text-slate-600">
                        {wrongCount === 0
                          ? "Bạn không sai câu nào."
                          : weakestType
                            ? `Nên ôn thêm dạng ${getTypeMeta(weakestType.type).fullLabel.toLowerCase()}, tỉ lệ đúng hiện là ${weakestType.accuracy}%.`
                            : "Xem lại các câu sai ở bên dưới."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={retryTest} className="ui-btn ui-btn-primary ui-btn-lg">
                      Làm lại
                    </button>
                    <button type="button" onClick={() => setReviewFilter("wrong")} className="ui-btn ui-btn-outline ui-btn-lg">
                      Xem câu sai
                    </button>
                    <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-outline ui-btn-lg">
                      Về bộ thẻ
                    </Link>
                    <Link href={`/dashboard/student/flashcards/${setId}/learn`} className="ui-btn ui-btn-outline ui-btn-lg">
                      Học tiếp
                    </Link>
                  </div>
                </div>
              </div>

              <div className="soft-card p-5 ">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-slate-950">Xem lại câu trả lời</h3>
                    <p className="mt-1 text-sm font-semibold text-slate-500">Bấm vào từng câu để xem chi tiết.</p>
                  </div>
                  <div className="flex rounded-2xl bg-slate-100 p-1">
                    {([
                      ["all", `Tất cả ${reviewItems.length}`],
                      ["wrong", `Sai ${wrongCount}`],
                      ["correct", `Đúng ${correctCount}`],
                    ] as Array<[ReviewFilter, string]>).map(([filter, label]) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setReviewFilter(filter)}
                        className={`rounded-xl px-3 py-2 text-xs font-bold transition ${reviewFilter === filter ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {filteredReviewItems.length === 0 ? (
                    <div className="rounded-2xl bg-emerald-50 p-4 text-sm font-bold text-emerald-700">Không có câu nào.</div>
                  ) : (
                    filteredReviewItems.map(({ question, index, value, isCorrect, correctAnswer, definition, pronunciation, example, exampleTranslation, audioUrl }) => {
                      const reviewKey = getQuestionKey(question, index);
                      const isOpen = openReviewKey === reviewKey;
                      return (
                        <div
                          key={reviewKey}
                          className={`rounded-2xl border transition ${isCorrect ? "border-emerald-100 bg-emerald-50/70" : "border-red-100 bg-red-50/70"}`}
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenReviewKey(isOpen ? undefined : reviewKey)}
                            className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-lg ${isCorrect ? "text-emerald-700" : "text-red-700"}`}>{isCorrect ? <Check className="h-5 w-5" aria-hidden="true" /> : <X className="h-5 w-5" aria-hidden="true" />}</span>
                                <p className="font-bold text-slate-900">Câu {index + 1}</p>
                                <span className="rounded-full bg-white/80 px-2.5 py-1 text-xs font-bold text-slate-600 ring-1 ring-slate-200">
                                  {getTypeMeta(question.type).label}
                                </span>
                                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                                  {isCorrect ? "Đúng" : "Sai"}
                                </span>
                              </div>
                              <p className="mt-1 line-clamp-1 text-sm font-semibold text-slate-700">{getQuestionPrompt(question)}</p>
                            </div>
                            <ChevronDown className={`h-5 w-5 shrink-0 text-slate-600 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                          </button>

                          {isOpen && (
                            <div className="border-t border-white/80 px-4 pb-4 pt-3">
                              <div className="grid gap-3 sm:grid-cols-2">
                                <p className="rounded-2xl bg-white/80 p-3 text-sm text-slate-600">
                                  Bạn trả lời<br /><span className="font-bold text-slate-950">{formatAnswer(value)}</span>
                                </p>
                                <div className="rounded-2xl bg-white/80 p-3 text-sm text-slate-600">
                                  <div className="flex items-start justify-between gap-3">
                                    <div>
                                      Đáp án đúng<br /><span className="font-bold text-emerald-700">{String(correctAnswer || "Chưa có")}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => playPronunciation(String(correctAnswer || ""), audioUrl)}
                                      disabled={!correctAnswer}
                                      aria-label={`Nghe phát âm ${String(correctAnswer || "")}`}
                                      title="Nghe phát âm"
                                      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-lg text-emerald-700 transition hover:bg-emerald-200 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                                    >
                                      <Volume2 className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <div className="mt-3 grid gap-3 rounded-2xl bg-white/70 p-3 text-sm text-slate-600 sm:grid-cols-2">
                                <p><span className="font-bold text-slate-800">Nghĩa:</span> {String(definition || "Chưa có")}</p>
                                <p><span className="font-bold text-slate-800">Phiên âm:</span> {pronunciation || "Chưa có"}</p>
                                <p className="sm:col-span-2"><span className="font-bold text-slate-800">Ví dụ:</span> {example || "Chưa có"}</p>
                                <p className="sm:col-span-2"><span className="font-bold text-slate-800">Dịch ví dụ:</span> {exampleTranslation || "Chưa có"}</p>
                                {audioUrl && (
                                  <audio controls className="mt-1 w-full sm:col-span-2" src={audioUrl}>
                                    Trình duyệt không hỗ trợ phát âm thanh.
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
              <div className="mt-6 soft-card p-4 ">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-slate-950">
                        Câu {currentIndex + 1} / {questions.length}
                      </p>
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                        {getTypeMeta(currentQuestion.type).label}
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
                          aria-label={`Câu ${index + 1}${answered ? ", đã trả lời" : ", chưa trả lời"}`}
                          className={`h-10 min-w-10 cursor-pointer rounded-xl border px-3 text-sm font-bold transition ${
                            index === currentIndex
                              ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                              : answered
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-white text-slate-500 hover:border-blue-300"
                          }`}
                        >
                          {index + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <section key={currentKey} className="mt-4 soft-card p-5  sm:p-6">
                <p className="text-sm font-bold text-slate-500">{getQuestionInstruction(currentQuestion)}</p>
                <h2 className="mt-3 rounded-2xl bg-blue-50 px-5 py-4 text-2xl font-bold leading-tight text-slate-950 ring-1 ring-blue-100 sm:text-3xl">
                  {getQuestionPrompt(currentQuestion) || "Chưa có nội dung câu hỏi"}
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
                          className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition hover:border-blue-400 ${
                            selected ? "border-blue-500 bg-blue-50 text-blue-900 shadow-sm" : "border-slate-200 text-slate-700"
                          }`}
                        >
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${selected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>
                            {optionLabels[optionIndex]}
                          </span>
                          <span>
                            {option}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQuestion.type === "written" && (
                  <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-4">
                    <p className="text-xs font-bold text-blue-700">Nghĩa</p>
                    <p className="mt-2 text-lg font-bold text-slate-900">{currentQuestion.definition ?? currentQuestion.promptDefinition ?? currentQuestion.prompt}</p>
                    <input
                      value={String(answers[currentKey] ?? "")}
                      onChange={(event) => setAnswer(event.target.value)}
                      aria-label="Câu trả lời của bạn"
                      placeholder="Gõ câu trả lời"
                      className="mt-4 w-full rounded-2xl border border-blue-200 bg-white px-5 py-3 font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-primary"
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
                          className={`flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-bold transition hover:border-blue-400 ${
                            selected ? "border-blue-500 bg-blue-50 text-blue-900 shadow-sm" : "border-slate-200 text-slate-700"
                          }`}
                        >
                          <span className={`flex h-7 w-7 items-center justify-center rounded-full border ${selected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"}`}>
                            {selected ? <Check className="h-4 w-4" aria-hidden="true" /> : null}
                          </span>
                          {value ? "Đúng" : "Sai"}
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-blue-100 bg-white px-4 py-4 shadow-sm">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToQuestion(currentIndex - 1)}
                    disabled={currentIndex === 0}
                    className="ui-btn ui-btn-outline ui-btn-lg"
                  >
                    Câu trước
                  </button>

                  {currentIndex === questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setShowSubmitConfirm(true)}
                      disabled={answeredCount === 0}
                      className="ui-btn ui-btn-primary ui-btn-lg"
                    >
                      {unansweredCount > 0 ? `Nộp bài (còn ${unansweredCount} câu)` : "Nộp bài"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => goToQuestion(currentIndex + 1)}
                      className="ui-btn ui-btn-primary ui-btn-lg"
                    >
                      Câu sau
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="mt-8 soft-card p-8 text-center ">
              <h2 className="text-2xl font-bold text-slate-900">Chưa có câu hỏi</h2>
              <p className="mt-2 text-slate-500">Bộ thẻ cần có thêm từ thì mới tạo được bài kiểm tra.</p>
            </div>
          )}

          <Dialog open={showSubmitConfirm} onOpenChange={setShowSubmitConfirm}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Nộp bài kiểm tra?</DialogTitle>
                <DialogDescription>
                  {unansweredCount > 0
                    ? `Bạn còn ${unansweredCount} câu chưa trả lời.`
                    : "Bạn đã trả lời hết các câu."}
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <button type="button" onClick={() => setShowSubmitConfirm(false)} className="ui-btn ui-btn-outline">
                  Làm tiếp
                </button>
                <button type="button" onClick={submit} className="ui-btn ui-btn-primary">
                  Nộp bài
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </DashboardLayout>
  );
}
