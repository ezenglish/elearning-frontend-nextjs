"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { assignmentService } from "@/src/services/assignment.service";
import type { AttemptData, SavedAnswer, SubmitResult } from "@/src/types/assignment.type";
import type { FullAssignment, FullQuestion, FullQuestionOption } from "@/src/types/assignment.type";
import FinishDialog from "@/components/homework/FinishDialog";
import HomeworkQuestion from "@/components/homework/HomeworkQuestion";
import ProgressHeader from "@/components/homework/ProgressHeader";
import QuestionNavigator, {
  type QuestionState,
} from "@/components/homework/QuestionNavigator";
import type { HomeworkQuestionData } from "@/constants/homework";

type PageProps = {
  params: Promise<{ id: string }>;
};

/* ────────────────────────────────────────────────────────────────
   Helpers: map API FullAssignment → HomeworkQuestionData[]
──────────────────────────────────────────────────────────────── */
function mapToHomeworkQuestion(
  q: FullQuestion,
  options: FullQuestionOption[]
): HomeworkQuestionData {
  return {
    id: q.question_id as unknown as number,
    text: q.question_text,
    options: options.map((o, idx) => ({
      key: o.option_id,
      label: String.fromCharCode(65 + idx), // A, B, C, D…
      text: o.option_text,
    })),
    correctAnswer: options.find((o) => o.is_correct)?.option_id ?? "",
    explanation: q.explanation ?? "",
  };
}

function flattenQuestions(assignment: FullAssignment): HomeworkQuestionData[] {
  const out: HomeworkQuestionData[] = [];
  for (const part of assignment.assignment_parts ?? []) {
    for (const group of part.question_groups ?? []) {
      const qs = [...(group.assignment_questions ?? [])].sort(
        (a, b) => a.order_index - b.order_index
      );
      for (const q of qs) {
        out.push(mapToHomeworkQuestion(q, q.question_options ?? []));
      }
    }
  }
  return out;
}

/* ────────────────────────────────────────────────────────────────
   Saved-answer indicator badge
──────────────────────────────────────────────────────────────── */
type SaveBadge = "idle" | "saving" | "saved" | "error";

function SaveBadgeUI({ status }: { status: SaveBadge }) {
  if (status === "idle") return null;
  const map: Record<Exclude<SaveBadge, "idle">, { label: string; cls: string }> = {
    saving: { label: "Đang lưu…", cls: "text-slate-400" },
    saved: { label: "✓ Đã lưu", cls: "text-emerald-600 font-medium" },
    error: { label: "⚠ Lưu thất bại", cls: "text-red-500" },
  };
  const { label, cls } = map[status as Exclude<SaveBadge, "idle">];
  return <span className={`text-xs transition-all ${cls}`}>{label}</span>;
}

/* ────────────────────────────────────────────────────────────────
   Page
──────────────────────────────────────────────────────────────── */
export default function HomeworkPage({ params }: PageProps) {
  const { id: assignmentId } = use(params);
  const router = useRouter();

  /* ── Loading / Error state ── */
  const [loadingState, setLoadingState] = useState<"loading" | "error" | "ready">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);

  /* ── Assignment & attempt data ── */
  const [assignment, setAssignment] = useState<FullAssignment | null>(null);
  const [attempt, setAttempt] = useState<AttemptData | null>(null);
  const [questions, setQuestions] = useState<HomeworkQuestionData[]>([]);

  /* ── Quiz state ── */
  const [currentIndex, setCurrentIndex] = useState(0);
  /**
   * answers: questionId (option_id) → selectedOptionId (option_id)
   * Đây là map từ questionId (câu hỏi) → optionId đã chọn.
   */
  const [answers, setAnswers] = useState<Record<string, string>>({});
  /** Tracks whether each question already has a saved answer on the server */
  const savedOnServerRef = useRef<Set<string>>(new Set());

  /* ── Auto-save badge ── */
  const [saveBadge, setSaveBadge] = useState<SaveBadge>("idle");
  const saveBadgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── Finish dialog ── */
  const [showFinish, setShowFinish] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);

  /* ── Timer: dựa trên server timestamp ── */
  /**
   * Thời điểm bắt đầu làm bài (ms), lấy từ attempt.started_at khi available,
   * fallback về Date.now() khi chưa load xong.
   */
  const [examStartMs, setExamStartMs] = useState<number>(() => Date.now());
  /**
   * Thời gian làm bài đã được freeze sau khi nộp ("5p 30s").
   * Khi null = chưa nộp → tính live.
   */
  const [frozenTimeSpent, setFrozenTimeSpent] = useState<string | null>(null);

  /* ── Check if already submitted ── */
  const isAlreadySubmitted = attempt?.status === "submitted";

  /* ────────────────────────────────
     INIT: load assignment + attempt
  ──────────────────────────────── */
  useEffect(() => {
    let cancelled = false;

    async function init() {
      setLoadingState("loading");
      setLoadError(null);

      try {
        /* 1. Load assignment structure */
        const full = await assignmentService.getFull(assignmentId);
        if (cancelled) return;
        setAssignment(full);
        const qs = flattenQuestions(full);
        setQuestions(qs);
        document.title = `${full.title} | Easy English`;

        /* 2. Kiểm tra đã có attempt chưa */
        let existingAttempt = await assignmentService.checkMyAttempt(assignmentId);
        if (cancelled) return;

        /* 3. Nếu chưa có → tạo mới */
        if (!existingAttempt) {
          existingAttempt = await assignmentService.startAttempt(assignmentId);
          if (cancelled) return;
        }
        setAttempt(existingAttempt);

        /* Đồng bộ timer với server */
        if (existingAttempt.started_at) {
          setExamStartMs(new Date(existingAttempt.started_at).getTime());
        }

        /* 4. Nếu đã submitted → lấy kết quả */
        if (existingAttempt.status === "submitted") {
          try {
            const result = await assignmentService.getResult(existingAttempt.attempt_id);
            if (!cancelled) {
              setSubmitResult({ score: result.score, correct: result.correct, total: result.correct + result.wrong });
              setShowFinish(true);
              /* Tính thời gian làm bài từ server timestamps */
              if (result.submittedAt && existingAttempt.started_at) {
                const ms = new Date(result.submittedAt).getTime() - new Date(existingAttempt.started_at).getTime();
                const totalSecs = Math.max(0, Math.floor(ms / 1000));
                const mins = Math.floor(totalSecs / 60);
                const secs = totalSecs % 60;
                setFrozenTimeSpent(`${mins}p ${secs}s`);
              } else if (existingAttempt.submitted_at && existingAttempt.started_at) {
                const ms = new Date(existingAttempt.submitted_at).getTime() - new Date(existingAttempt.started_at).getTime();
                const totalSecs = Math.max(0, Math.floor(ms / 1000));
                const mins = Math.floor(totalSecs / 60);
                const secs = totalSecs % 60;
                setFrozenTimeSpent(`${mins}p ${secs}s`);
              }
            }
          } catch {
            // ignore — vẫn cho xem bài
          }
        }

        /* 5. Khôi phục đáp án đã lưu (F5 / mất mạng / làm tiếp) */
        const saved: SavedAnswer[] = await assignmentService.getAnswers(existingAttempt.attempt_id);
        if (cancelled) return;

        const restored: Record<string, string> = {};
        const onServer = new Set<string>();
        for (const a of saved) {
          restored[a.questionId] = a.selectedOptionId;
          onServer.add(a.questionId);
        }
        savedOnServerRef.current = onServer;
        setAnswers(restored);

        setLoadingState("ready");
      } catch (err: unknown) {
        if (cancelled) return;
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
          "Không thể tải bài tập. Vui lòng thử lại.";
        setLoadError(msg);
        setLoadingState("error");
      }
    }

    init();
    return () => { cancelled = true; };
  }, [assignmentId]);

  /* ────────────────────────────────
     SELECT ANSWER (save/update)
  ──────────────────────────────── */
  const handleSelect = useCallback(
    async (selectedOptionId: string) => {
      if (!attempt || isAlreadySubmitted) return;

      const currentQuestion = questions[currentIndex];
      if (!currentQuestion) return;
      const questionId = String(currentQuestion.id);

      /* Optimistic update */
      setAnswers((prev) => ({ ...prev, [questionId]: selectedOptionId }));

      /* Show saving badge */
      if (saveBadgeTimerRef.current) clearTimeout(saveBadgeTimerRef.current);
      setSaveBadge("saving");

      try {
        const alreadySaved = savedOnServerRef.current.has(questionId);
        if (alreadySaved) {
          await assignmentService.updateAnswer(attempt.attempt_id, questionId, {
            selectedOptionId,
          });
        } else {
          await assignmentService.saveAnswer(attempt.attempt_id, {
            questionId,
            selectedOptionId,
          });
          savedOnServerRef.current.add(questionId);
        }
        setSaveBadge("saved");
      } catch {
        setSaveBadge("error");
      } finally {
        saveBadgeTimerRef.current = setTimeout(() => setSaveBadge("idle"), 2500);
      }
    },
    [attempt, isAlreadySubmitted, questions, currentIndex]
  );

  /* ────────────────────────────────
     SUBMIT
  ──────────────────────────────── */
  const handleConfirmSubmit = useCallback(async () => {
    if (!attempt) return;
    setIsSubmitting(true);
    setSubmitError(null);

    /* Snapshot client-side time trước khi gọi API (fallback) */
    const clientSubmitMs = Date.now();

    try {
      const result = await assignmentService.submitAttempt(attempt.attempt_id);
      setSubmitResult(result);

      /* Ưu tiên tính từ server timestamps; fallback về client measurement */
      let frozen: string;
      if (result.startedAt && result.submittedAt) {
        const ms = new Date(result.submittedAt).getTime() - new Date(result.startedAt).getTime();
        const totalSecs = Math.max(0, Math.floor(ms / 1000));
        frozen = `${Math.floor(totalSecs / 60)}p ${totalSecs % 60}s`;
      } else {
        const elapsedSecs = Math.max(0, Math.floor((clientSubmitMs - examStartMs) / 1000));
        frozen = `${Math.floor(elapsedSecs / 60)}p ${elapsedSecs % 60}s`;
      }
      setFrozenTimeSpent(frozen);
      setAttempt((prev) => prev ? { ...prev, status: "submitted" } : prev);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        "Nộp bài thất bại. Vui lòng thử lại.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  }, [attempt, examStartMs]);

  /* ────────────────────────────────
     DERIVED
  ──────────────────────────────── */
  const total = questions.length;

  const getQuestionState = useCallback(
    (index: number): QuestionState => {
      if (index === currentIndex) return "current";
      const q = questions[index];
      if (!q) return "unanswered";
      const qId = String(q.id);
      if (!answers[qId]) return "unanswered";
      /* When already submitted the correctAnswer is the option with is_correct=true */
      return answers[qId] === q.correctAnswer ? "answered" : "wrong";
    },
    [currentIndex, questions, answers]
  );

  const timeSpent = useMemo(() => {
    /* Nếu đã nộp → dùng giá trị frozen */
    if (frozenTimeSpent) return frozenTimeSpent;
    const elapsed = Math.floor((Date.now() - examStartMs) / 1000);
    const mins = Math.floor(elapsed / 60);
    const secs = elapsed % 60;
    return `${mins}p ${secs}s`;
  }, [frozenTimeSpent, examStartMs]);

  const answeredCount = Object.keys(answers).length;
  const progressPercent = total > 0 ? (answeredCount / total) * 100 : 0;

  /* ────────────────────────────────
     RENDER STATES
  ──────────────────────────────── */

  /* Loading skeleton */
  if (loadingState === "loading") {
    return (
      <div className="section-container section-spacing pt-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 h-5 w-48 animate-pulse rounded-full bg-slate-200" />
          <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="h-8 w-3/4 animate-pulse rounded-xl bg-slate-200" />
                <div className="h-4 w-1/2 animate-pulse rounded-full bg-slate-200" />
                <div className="h-2 w-full animate-pulse rounded-full bg-slate-200" />
              </div>
              <div className="rounded-2xl border border-slate-200 p-8">
                <div className="space-y-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-12 animate-pulse rounded-xl bg-slate-100" />
                  ))}
                </div>
              </div>
            </div>
            <div className="hidden lg:block">
              <div className="rounded-2xl border border-slate-200 p-5">
                <div className="h-4 w-32 animate-pulse rounded-full bg-slate-200" />
                <div className="mt-4 grid grid-cols-5 gap-2">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="h-9 w-9 animate-pulse rounded-lg bg-slate-100" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* Error state */
  if (loadingState === "error") {
    return (
      <div className="section-container section-spacing pt-24">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            ⚠️
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Không thể tải bài tập</h1>
          <p className="mt-2 text-slate-500">{loadError}</p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Thử lại
            </button>
            <Link
              href="/dashboard/student/schedule"
              className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Về Lịch học
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const current = questions[currentIndex];

  return (
    <div className="section-container section-spacing pt-24">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link href="/dashboard/student/schedule" className="transition-colors hover:text-blue-600">
            Lịch học
          </Link>
          <span>/</span>
          <span className="text-slate-900">{assignment?.title ?? "Bài tập"}</span>
        </nav>

        <button
          type="button"
          onClick={() => router.push("/dashboard/student/schedule")}
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-blue-600"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Quay lại
        </button>

        {/* Already submitted banner */}
        {isAlreadySubmitted && !showFinish && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3">
            <span className="text-emerald-600">✓</span>
            <p className="text-sm text-emerald-700 font-medium">
              Bạn đã nộp bài này rồi. Đây là chế độ xem lại đáp án.
            </p>
            <button
              type="button"
              onClick={() => setShowFinish(true)}
              className="ml-auto text-xs font-semibold text-emerald-700 underline hover:no-underline"
            >
              Xem kết quả
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_260px]">
          <div className="space-y-6">
            <ProgressHeader
              title={assignment?.title ?? ""}
              lesson={`Bài tập • ${assignment?.assignment_type ?? ""}`}
              deadline={""}
              currentQuestion={currentIndex + 1}
              totalQuestions={total}
              progressPercent={progressPercent}
            />

            {current && (
              <HomeworkQuestion
                question={current}
                selectedAnswer={answers[String(current.id)] ?? null}
                showResult={isAlreadySubmitted}
                onSelectAnswer={handleSelect}
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
              >
                Câu trước
              </button>

              {/* Save badge */}
              <SaveBadgeUI status={saveBadge} />

              {currentIndex < total - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Câu sau
                </button>
              ) : !isAlreadySubmitted ? (
                <button
                  type="button"
                  onClick={() => setShowFinish(true)}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Hoàn thành bài tập
                </button>
              ) : null}
            </div>
          </div>

          <div className="hidden lg:block">
            <QuestionNavigator
              total={total}
              currentIndex={currentIndex}
              getQuestionState={getQuestionState}
              onNavigate={setCurrentIndex}
            />
          </div>
        </div>
      </div>

      <FinishDialog
        isOpen={showFinish}
        isSubmitting={isSubmitting}
        submitError={submitError}
        isSubmitted={isAlreadySubmitted || submitResult !== null}
        score={submitResult?.score}
        correct={submitResult?.correct}
        total={submitResult?.total}
        timeSpent={timeSpent}
        onConfirmSubmit={handleConfirmSubmit}
        onReview={() => setShowFinish(false)}
        onBackToSchedule={() => router.push("/dashboard/student/schedule")}
      />
    </div>
  );
}
