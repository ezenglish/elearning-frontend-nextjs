"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Clock, Volume2, X } from "lucide-react";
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

  const resultCorrectCount = getResultCorrectCount(result, questions.length);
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
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={result ? "Kết quả kiểm tra" : "Kiểm tra"}
      subtitle="Gồm câu trắc nghiệm, tự viết và đúng sai."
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
      ) : (
        <div>
          {result ? (
            <section className="space-y-5">
              <div className="rounded-[20px] bg-blue-950 p-5 text-white sm:px-8 sm:py-7">
                <h2 className="text-[1.5rem] font-bold leading-8 sm:text-[2.125rem] sm:leading-[2.5rem]">
                  Đúng {resultCorrectCount}/{questions.length} câu
                </h2>
                <p className="mt-2 text-blue-100">
                  Làm trong {formatTime(elapsedSeconds)}.{" "}
                  {wrongCount === 0
                    ? "Bạn không sai câu nào."
                    : weakestType
                      ? `Nên ôn thêm dạng ${getTypeMeta(weakestType.type).fullLabel.toLowerCase()}, tỉ lệ đúng hiện là ${weakestType.accuracy}%.`
                      : "Xem lại các câu sai ở bên dưới."}
                </p>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {wrongCount > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewFilter("wrong");
                        document.getElementById("xem-lai")?.scrollIntoView({ block: "start" });
                      }}
                      className="ui-btn ui-btn-primary"
                    >
                      Xem câu sai
                    </button>
                  ) : null}
                  <button type="button" onClick={retryTest} className="ui-btn bg-white text-slate-900 hover:bg-blue-50">
                    Làm lại
                  </button>
                  <Link
                    href={`/dashboard/student/flashcards/${setId}/learn`}
                    className="ui-btn text-white hover:bg-white/10"
                  >
                    Học theo câu hỏi
                  </Link>
                </div>
              </div>

              <ul className="grid gap-4 sm:grid-cols-3">
                {typeStats.map(({ type, correct, total }) => {
                  const percent = total ? (correct / total) * 100 : 0;
                  return (
                    <li key={type} className="soft-card p-5 sm:p-6">
                      <p className="text-sm text-slate-600">{getTypeMeta(type).fullLabel}</p>
                      <p className="mb-2 mt-1 text-[1.25rem] font-bold leading-7 tabular-nums text-slate-900">
                        {correct}/{total}
                      </p>
                      <Progress
                        value={percent}
                        aria-label={getTypeMeta(type).fullLabel}
                        indicatorClassName={percent < 60 ? "bg-amber-500" : "bg-emerald-700"}
                      />
                    </li>
                  );
                })}
              </ul>

              <div id="xem-lai" className="soft-card scroll-mt-6 p-5 sm:p-6">
                <div className="flex flex-col gap-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Xem lại câu trả lời</h2>
                    <p className="mt-1 text-sm text-slate-600">Bấm vào từng câu để xem chi tiết.</p>
                  </div>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc câu trả lời">
                    {([
                      ["all", `Tất cả ${reviewItems.length}`],
                      ["wrong", `Sai ${wrongCount}`],
                      ["correct", `Đúng ${correctCount}`],
                    ] as Array<[ReviewFilter, string]>).map(([filter, label]) => (
                      <button
                        key={filter}
                        type="button"
                        aria-pressed={reviewFilter === filter}
                        onClick={() => setReviewFilter(filter)}
                        className={`ui-btn ui-btn-sm ${reviewFilter === filter ? "ui-btn-secondary" : "ui-btn-outline"}`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 divide-y divide-border">
                  {filteredReviewItems.length === 0 ? (
                    <div className="py-4 text-slate-600">Không có câu nào.</div>
                  ) : (
                    filteredReviewItems.map(({ question, index, value, isCorrect, correctAnswer, definition, pronunciation, example, exampleTranslation, audioUrl }) => {
                      const reviewKey = getQuestionKey(question, index);
                      const isOpen = openReviewKey === reviewKey;
                      return (
                        <div
                          key={reviewKey}
                        >
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() => setOpenReviewKey(isOpen ? undefined : reviewKey)}
                            className="flex w-full items-center justify-between gap-4 py-3.5 text-left"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start gap-3">
                                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${isCorrect ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                                  {isCorrect ? <Check className="h-5 w-5" aria-label="Đúng" /> : <X className="h-5 w-5" aria-label="Sai" />}
                                </span>
                                <span className="min-w-0">
                                  <span className="block font-semibold text-slate-900">
                                    Câu {index + 1}: {getQuestionPrompt(question)}
                                  </span>
                                  <span className="block text-sm text-slate-600">
                                    Bạn trả lời: {formatAnswer(value)}.
                                    {isCorrect ? "" : ` Đáp án đúng: ${String(correctAnswer || "Chưa có")}`}
                                  </span>
                                </span>
                              </div>
                            </div>
                            <ChevronDown className={`h-5 w-5 shrink-0 text-slate-600 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                          </button>

                          {isOpen && (
                            <div className="pb-4 sm:pl-13">
                              <div className="grid gap-3 sm:grid-cols-2">
                                <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                                  Bạn trả lời<br /><span className="font-bold text-slate-950">{formatAnswer(value)}</span>
                                </p>
                                <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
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
                                      className="ui-btn ui-btn-outline ui-btn-icon shrink-0"
                                    >
                                      <Volume2 className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                              <div className="mt-3 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 sm:grid-cols-2">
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
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
              <section key={currentKey} className="soft-card p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold text-primary-hover">
                    Câu {currentIndex + 1}, {getTypeMeta(currentQuestion.type).label.toLowerCase()}
                  </p>
                  <p className="flex items-center gap-2 font-semibold tabular-nums text-slate-900">
                    <Clock className="h-4.5 w-4.5" aria-hidden="true" />
                    <span className="sr-only">Thời gian</span>
                    {formatTime(elapsedSeconds)}
                  </p>
                </div>
                <p className="mt-4 text-sm text-slate-600">{getQuestionInstruction(currentQuestion)}</p>
                <h2 className="mt-1 break-words text-xl font-bold leading-snug text-slate-900">
                  {getQuestionPrompt(currentQuestion) || "Chưa có nội dung câu hỏi"}
                </h2>

                {currentQuestion.type === "multiple_choice" && (
                  <div className="mt-5 grid gap-2.5">
                    {(currentQuestion.options ?? currentQuestion.choices ?? []).map((option, optionIndex) => {
                      const selected = answers[currentKey] === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setAnswer(option)}
                          aria-pressed={selected}
                          className={`focus-ring flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-left text-slate-900 transition-colors ${
                            selected ? "border-primary bg-primary-light" : "border-border hover:border-primary"
                          }`}
                        >
                          <span className="font-semibold text-slate-600">{optionLabels[optionIndex]}</span>
                          <span className="min-w-0 break-words">{option}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {currentQuestion.type === "written" && (
                  <div className="mt-4">
                    <label htmlFor="test-answer" className="mb-2 block text-sm font-semibold text-slate-900">
                      Câu trả lời của bạn
                    </label>
                    <input
                      value={String(answers[currentKey] ?? "")}
                      onChange={(event) => setAnswer(event.target.value)}
                      id="test-answer"
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="Gõ câu trả lời"
                      className="ui-field"
                      autoFocus
                    />
                  </div>
                )}

                {currentQuestion.type === "true_false" && (
                  <div className="mt-5 grid gap-2.5">
                    {[true, false].map((value) => {
                      const selected = answers[currentKey] === value;
                      return (
                        <button
                          key={String(value)}
                          type="button"
                          onClick={() => setAnswer(value)}
                          aria-pressed={selected}
                          className={`focus-ring flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-left text-slate-900 transition-colors ${
                            selected ? "border-primary bg-primary-light" : "border-border hover:border-primary"
                          }`}
                        >
                          <span className={`h-5 w-5 shrink-0 rounded-full border-2 ${selected ? "border-[6px] border-primary" : "border-slate-400"}`} />
                          {value ? "Đúng" : "Sai"}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="mt-6 flex justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => goToQuestion(currentIndex - 1)}
                    disabled={currentIndex === 0}
                    className="ui-btn ui-btn-outline"
                  >
                    Câu trước
                  </button>
                  {currentIndex < questions.length - 1 ? (
                    <button type="button" onClick={() => goToQuestion(currentIndex + 1)} className="ui-btn ui-btn-primary">
                      Câu sau
                    </button>
                  ) : null}
                </div>
              </section>

              <aside className="soft-card p-5 sm:p-6">
                <h2 className="text-lg font-bold text-slate-900">
                  Đã trả lời {answeredCount}/{questions.length}
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {questions.map((question, index) => {
                    const key = getQuestionKey(question, index);
                    const answered = answers[key] !== undefined && String(answers[key]).trim() !== "";
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => goToQuestion(index)}
                        aria-current={index === currentIndex ? "true" : undefined}
                        aria-label={`Câu ${index + 1}${answered ? ", đã trả lời" : ", chưa trả lời"}`}
                        className={`focus-ring h-10 w-10 rounded-lg border text-sm font-semibold tabular-nums ${
                          index === currentIndex
                            ? "border-2 border-primary bg-primary-light text-primary-hover"
                            : answered
                              ? "border-transparent bg-blue-100 text-primary-hover"
                              : "border-border bg-white text-slate-600 hover:border-primary"
                        }`}
                      >
                        {index + 1}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setShowSubmitConfirm(true)}
                  disabled={answeredCount === 0}
                  className={`ui-btn mt-5 w-full ${unansweredCount > 0 ? "ui-btn-outline" : "ui-btn-primary"}`}
                >
                  {unansweredCount > 0 ? `Nộp bài (còn ${unansweredCount} câu)` : "Nộp bài"}
                </button>
              </aside>
            </div>
          ) : (
            <div className="soft-card p-8 text-center">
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
