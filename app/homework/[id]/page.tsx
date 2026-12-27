"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { assignmentService } from "@/services/assignment.service";
import type {
  AttemptData,
  AssignmentHistory,
  FullAssignment,
  FullPart,
  FullQuestionGroup,
  FullQuestion,
} from "@/types/assignment.type";
import ExamHeader from "@/components/homework/ExamHeader";
import ExamSidebar from "@/components/homework/ExamSidebar";
import ExamQuestionContent, {
  type ExamQuestion,
  type ExamOption,
} from "@/components/homework/ExamQuestionContent";
import ExamResultPanel from "@/components/homework/ExamResultPanel";

/* ──────────────────────────────────────────────────────────────
   Types
────────────────────────────────────────────────────────────── */
type PageProps = { params: Promise<{ id: string }> };
type ViewState = "loading" | "error" | "exam" | "result";

type SaveBadge = "idle" | "saving" | "saved" | "error";

/* ──────────────────────────────────────────────────────────────
   Helper: flatten FullAssignment → ExamQuestion[]
────────────────────────────────────────────────────────────── */
function flattenQuestions(assignment: FullAssignment): ExamQuestion[] {
  const out: ExamQuestion[] = [];
  let questionNo = 1;

  const parts = [...(assignment.assignment_parts ?? [])].sort(
    (a, b) => a.order_index - b.order_index
  );

  for (const part of parts) {
    const groups = [...(part.question_groups ?? [])].sort(
      (a, b) => a.order_index - b.order_index
    );

    for (const group of groups) {
      const qs = [...(group.assignment_questions ?? [])].sort(
        (a, b) => a.order_index - b.order_index
      );

      for (const q of qs) {
        const opts = [...(q.question_options ?? [])].sort(
          (a, b) => a.order_index - b.order_index
        );
        const options: ExamOption[] = opts.map((o, idx) => ({
          id: o.option_id,
          label: String.fromCharCode(65 + idx), // A, B, C, D
          text: o.option_text,
        }));

        const correctOpt = opts.find((o) => o.is_correct);

        out.push({
          id: q.question_id,
          questionNo: questionNo++,
          text: q.question_text,
          options,
          partNo: part.part_no,
          partTitle: part.title,
          groupInstructions: group.instructions ?? undefined,
          groupAudioUrl: group.audio_url ?? undefined,
          groupImageUrl: group.image_url ?? undefined,
          explanation: q.explanation,
          // Store correctOptionId as extra data via closure reference
          // (accessed separately via correctOptionId map)
          _correctOptionId: correctOpt?.option_id,
        } as ExamQuestion & { _correctOptionId?: string });
      }
    }
  }

  return out;
}

/** Build sidebar bubble entries */
function buildSidebarItems(
  questions: (ExamQuestion & { _correctOptionId?: string })[]
) {
  return questions.map((q, _idx) => ({
    id: q.id,
    partNo: q.partNo,
    label: String(q.questionNo),
  }));
}

/* ──────────────────────────────────────────────────────────────
   SaveBadge UI
────────────────────────────────────────────────────────────── */
function SaveBadgeUI({ status }: { status: SaveBadge }) {
  if (status === "idle") return null;
  const map: Record<Exclude<SaveBadge, "idle">, { label: string; cls: string }> = {
    saving: { label: "Đang lưu…", cls: "text-slate-500" },
    saved: { label: "Đã lưu", cls: "text-emerald-700 font-medium" },
    error: { label: "Lưu thất bại", cls: "text-red-700 font-medium" },
  };
  const { label, cls } = map[status as Exclude<SaveBadge, "idle">];
  return (
    <span role="status" className={`text-sm ${cls}`}>{label}</span>
  );
}

/* ──────────────────────────────────────────────────────────────
   Confirm Submit Dialog
────────────────────────────────────────────────────────────── */
function ConfirmDialog({
  answeredCount,
  totalCount,
  isSubmitting,
  submitError,
  onConfirm,
  onCancel,
}: {
  answeredCount: number;
  totalCount: number;
  isSubmitting: boolean;
  submitError: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const unanswered = totalCount - answeredCount;

  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nộp bài?</DialogTitle>
          <DialogDescription>
            {unanswered > 0
              ? `Bạn còn ${unanswered} câu chưa trả lời. `
              : `Bạn đã trả lời đủ ${totalCount} câu. `}
            Sau khi nộp, bạn không thể sửa đáp án.
          </DialogDescription>
        </DialogHeader>
        {submitError ? (
          <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800">
            {submitError}
          </p>
        ) : null}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Xem lại
          </Button>
          <Button type="button" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? "Đang nộp bài..." : submitError ? "Thử lại" : "Nộp bài"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ──────────────────────────────────────────────────────────────
   Page
────────────────────────────────────────────────────────────── */
export default function HomeworkPage({ params }: PageProps) {
  const { id: assignmentId } = use(params);
  const router = useRouter();

  /* ── View / error ── */
  const [view, setView] = useState<ViewState>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);

  /* ── Data ── */
  const [assignment, setAssignment] = useState<FullAssignment | null>(null);
  const [questions, setQuestions] = useState<
    (ExamQuestion & { _correctOptionId?: string })[]
  >([]);
  const [attempt, setAttempt] = useState<AttemptData | null>(null);
  const [history, setHistory] = useState<AssignmentHistory>({
    official: null,
    practices: [],
  });

  /* ── Exam state ── */
  const [currentIndex, setCurrentIndex] = useState(0);
  /** questionId → selectedOptionId */
  const [answers, setAnswers] = useState<Record<string, string>>({});
  /** questionIds already persisted on server */
  const savedOnServerRef = useRef<Set<string>>(new Set());

  /* ── Auto-save badge ── */
  const [saveBadge, setSaveBadge] = useState<SaveBadge>("idle");
  const saveBadgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ── Submit dialog ── */
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  /* ── Submit result (for result view) ── */
  const [submitResult, setSubmitResult] = useState<{
    score: number;
    correct: number;
    total: number;
    timeSpent: string;
    attemptType: "official" | "practice";
  } | null>(null);

  /* ── Timer ── */
  const [examStartMs, setExamStartMs] = useState<number>(() => Date.now());

  /* ── Retry ── */
  const [isRetrying, setIsRetrying] = useState(false);

  /* ──────────────────────────────────────
     INIT
  ────────────────────────────────────── */
  const initPage = useCallback(
    async (opts: { forceNewAttempt?: boolean } = {}) => {
      setView("loading");
      setLoadError(null);
      setCurrentIndex(0);

      try {
        /* 1. Load assignment full structure */
        const [full, hist] = await Promise.all([
          assignmentService.getFull(assignmentId),
          assignmentService.getHistory(assignmentId).catch(() => ({
            official: null,
            practices: [],
          })),
        ]);

        setAssignment(full);
        document.title = `${full.title} | Easy English`;

        const qs = flattenQuestions(full);
        setQuestions(qs);
        setHistory(hist);
        // Published before any question was added: do not start an empty attempt.
        if (qs.length === 0) {
          setLoadError("Bài tập này chưa có câu hỏi. Giáo viên sẽ bổ sung sau.");
          setView("error");
          return;
        }

        /* 2. Determine attempt */
        let activeAttempt: AttemptData | null = null;

        if (!opts.forceNewAttempt) {
          // Check for in_progress practice attempt first
          const inProgressPractice = hist.practices.find(
            (r) => r.status === "in_progress"
          );

          if (inProgressPractice) {
            // Resume practice
            activeAttempt = {
              attempt_id: inProgressPractice.attempt_id,
              assignment_id: assignmentId,
              student_id: "",
              status: "in_progress",
              attempt_type: "practice",
              attempt_no: inProgressPractice.attempt_no,
              started_at: inProgressPractice.started_at,
              submitted_at: null,
            };
          } else if (hist.official) {
            if (hist.official.status === "in_progress") {
              // Resume official
              activeAttempt = {
                attempt_id: hist.official.attempt_id,
                assignment_id: assignmentId,
                student_id: "",
                status: "in_progress",
                attempt_type: "official",
                attempt_no: hist.official.attempt_no,
                started_at: hist.official.started_at,
                submitted_at: null,
              };
            } else if (hist.official.status === "submitted") {
              // Already submitted official → go to result
              setAttempt({
                attempt_id: hist.official.attempt_id,
                assignment_id: assignmentId,
                student_id: "",
                status: "submitted",
                attempt_type: "official",
                attempt_no: hist.official.attempt_no,
                started_at: hist.official.started_at,
                submitted_at: hist.official.submitted_at,
              });
              setAnswers(
                Object.fromEntries(
                  (await assignmentService.getAnswers(hist.official.attempt_id))
                    .filter((a) => a.questionId && a.selectedOptionId)
                    .map((a) => [a.questionId, a.selectedOptionId as string])
                )
              );
              setView("result");
              return;
            }
          }
        }

        /* 3. No active attempt → start new */
        if (!activeAttempt) {
          activeAttempt = await assignmentService.startAttempt(assignmentId);
        }

        setAttempt(activeAttempt);
        if (activeAttempt.started_at) {
          setExamStartMs(new Date(activeAttempt.started_at).getTime());
        } else {
          setExamStartMs(Date.now());
        }

        /* 4. Restore saved answers */
        setAnswers({});
        savedOnServerRef.current = new Set();

        const saved = await assignmentService.getAnswers(activeAttempt.attempt_id);
        const restored: Record<string, string> = {};
        const onServer = new Set<string>();
        for (const a of saved) {
          if (a.questionId && a.selectedOptionId) {
            restored[a.questionId] = a.selectedOptionId;
            onServer.add(a.questionId);
          }
        }
        savedOnServerRef.current = onServer;
        setAnswers(restored);

        setView("exam");
      } catch (err: unknown) {
        setLoadError(
          getApiErrorMessage(err, "Không thể tải bài tập. Vui lòng thử lại.")
        );
        setView("error");
      }
    },
    [assignmentId]
  );

  useEffect(() => {
    initPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  /* ──────────────────────────────────────
     SELECT ANSWER
  ────────────────────────────────────── */
  const handleSelect = useCallback(
    async (optionId: string) => {
      if (!attempt || attempt.status === "submitted") return;
      const q = questions[currentIndex];
      if (!q) return;
      const questionId = q.id;

      // Optimistic update
      setAnswers((prev) => ({ ...prev, [questionId]: optionId }));

      if (saveBadgeTimerRef.current) clearTimeout(saveBadgeTimerRef.current);
      setSaveBadge("saving");

      try {
        const alreadySaved = savedOnServerRef.current.has(questionId);
        if (alreadySaved) {
          await assignmentService.updateAnswer(attempt.attempt_id, questionId, {
            selectedOptionId: optionId,
          });
        } else {
          await assignmentService.saveAnswer(attempt.attempt_id, {
            questionId,
            selectedOptionId: optionId,
          });
          savedOnServerRef.current.add(questionId);
        }
        setSaveBadge("saved");
      } catch (error) {
        setSaveBadge("error");
        notify.error(
          getApiErrorMessage(error, "Không thể lưu đáp án. Vui lòng thử lại.")
        );
      } finally {
        saveBadgeTimerRef.current = setTimeout(
          () => setSaveBadge("idle"),
          2500
        );
      }
    },
    [attempt, questions, currentIndex]
  );

  /* ──────────────────────────────────────
     SUBMIT
  ────────────────────────────────────── */
  const handleConfirmSubmit = useCallback(async () => {
    if (!attempt) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const clientSubmitMs = Date.now();

    try {
      const result = await assignmentService.submitAttempt(attempt.attempt_id);

      // Compute time spent
      let timeSpent: string;
      if (result.startedAt && result.submittedAt) {
        const ms =
          new Date(result.submittedAt).getTime() -
          new Date(result.startedAt).getTime();
        const secs = Math.max(0, Math.floor(ms / 1000));
        timeSpent = `${Math.floor(secs / 60)}p ${secs % 60}s`;
      } else {
        const secs = Math.max(
          0,
          Math.floor((clientSubmitMs - examStartMs) / 1000)
        );
        timeSpent = `${Math.floor(secs / 60)}p ${secs % 60}s`;
      }

      setSubmitResult({
        score: result.score,
        correct: result.correct,
        total: result.total,
        timeSpent,
        attemptType: attempt.attempt_type,
      });

      setAttempt((prev) =>
        prev ? { ...prev, status: "submitted" } : prev
      );

      // Refresh history, and the questions: answers are only sent after submitting
      const [newHist, full] = await Promise.all([
        assignmentService.getHistory(assignmentId).catch(() => history),
        assignmentService.getFull(assignmentId).catch(() => null),
      ]);
      setHistory(newHist);
      if (full) setQuestions(flattenQuestions(full));

      setShowConfirm(false);
      setView("result");
      notify.success("Nộp bài thành công.");
    } catch (err: unknown) {
      setSubmitError(
        getApiErrorMessage(err, "Nộp bài thất bại. Vui lòng thử lại.")
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [attempt, examStartMs, assignmentId, history]);

  /* ──────────────────────────────────────
     RETRY (Practice)
  ────────────────────────────────────── */
  const handleRetry = useCallback(async () => {
    setIsRetrying(true);
    try {
      const newAttempt = await assignmentService.retryAttempt(assignmentId);
      setAttempt(newAttempt);
      setExamStartMs(
        newAttempt.started_at
          ? new Date(newAttempt.started_at).getTime()
          : Date.now()
      );
      setAnswers({});
      savedOnServerRef.current = new Set();
      setSubmitResult(null);
      setCurrentIndex(0);

      // Refresh history
      const newHist = await assignmentService
        .getHistory(assignmentId)
        .catch(() => history);
      setHistory(newHist);

      setView("exam");
    } catch (err: unknown) {
      notify.error(
        getApiErrorMessage(err, "Không thể tạo bài luyện. Vui lòng thử lại.")
      );
    } finally {
      setIsRetrying(false);
    }
  }, [assignmentId, history]);

  /* ──────────────────────────────────────
     Review (go back to exam after submit)
  ────────────────────────────────────── */
  const handleReview = useCallback(() => {
    setView("exam");
  }, []);

  /* ──────────────────────────────────────
     DERIVED
  ────────────────────────────────────── */
  const total = questions.length;
  const answeredIds = new Set(
    Object.entries(answers)
      .filter(([, v]) => !!v)
      .map(([k]) => k)
  );
  const answeredCount = answeredIds.size;

  const isSubmitted = attempt?.status === "submitted";

  const sidebarItems = buildSidebarItems(questions);

  /* ──────────────────────────────────────
     RENDER — Loading
  ────────────────────────────────────── */
  if (view === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
          <p className="text-sm font-medium text-slate-500">
            Đang tải bài thi…
          </p>
        </div>
      </div>
    );
  }

  /* ──────────────────────────────────────
     RENDER — Error
  ────────────────────────────────────── */
  if (view === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-3xl">
            ⚠️
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Không thể tải bài tập
          </h1>
          <p className="mt-2 text-sm text-slate-500">{loadError}</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => initPage()}
              className="rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Thử lại
            </button>
            <Link
              href="/dashboard/student/my-courses"
              className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Về Khóa học
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ──────────────────────────────────────
     RENDER — Result
  ────────────────────────────────────── */
  if (view === "result") {
    return (
      <div className="min-h-dvh bg-slate-50">
        <ExamResultPanel
          assignmentTitle={assignment?.title ?? "Bài thi"}
          officialRecord={history.official}
          practiceRecords={history.practices}
          currentResult={submitResult ?? undefined}
          onRetry={handleRetry}
          onReview={handleReview}
          isRetrying={isRetrying}
        />
      </div>
    );
  }

  /* ──────────────────────────────────────
     RENDER — Exam
  ────────────────────────────────────── */
  const currentQuestion = questions[currentIndex];

  return (
    <div className="min-h-dvh bg-slate-50">
      {/* Fixed header */}
      <ExamHeader
        title={assignment?.title ?? "Bài thi"}
        attemptType={attempt?.attempt_type ?? "official"}
        attemptNo={attempt?.attempt_no ?? 1}
        startedAtMs={examStartMs}
        answeredCount={answeredCount}
        totalCount={total}
        isSubmitted={isSubmitted ?? false}
        onSubmit={() => {
          setSubmitError(null);
          setShowConfirm(true);
        }}
      />

      {/* Main layout: content + sidebar */}
      <div className="flex pt-[72px]">
        {/* Content area */}
        <div className="min-w-0 flex-1 pb-20 lg:pb-0">
          <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6">
            {/* Already submitted banner (review mode) */}
            {isSubmitted && (
              <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                <p className="flex-1 text-sm font-medium text-emerald-700">
                  Chế độ xem lại đáp án
                </p>
                <button
                  type="button"
                  onClick={() => setView("result")}
                  className="text-xs font-bold text-emerald-700 underline hover:no-underline"
                >
                  Xem kết quả
                </button>
              </div>
            )}

            {/* Question content */}
            {currentQuestion && (
              <ExamQuestionContent
                question={currentQuestion}
                selectedOptionId={answers[currentQuestion.id] ?? null}
                showResult={isSubmitted ?? false}
                correctOptionId={
                  (currentQuestion as ExamQuestion & { _correctOptionId?: string })
                    ._correctOptionId
                }
                onSelect={handleSelect}
              />
            )}

            {/* Navigation */}
            <div className="mt-6 flex items-center justify-between">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="ui-btn ui-btn-outline h-11"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                Câu trước
              </button>

              <SaveBadgeUI status={saveBadge} />

              {currentIndex < total - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="ui-btn ui-btn-primary h-11"
                >
                  Câu sau
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              ) : !isSubmitted ? (
                <button
                  type="button"
                  onClick={() => {
                    setSubmitError(null);
                    setShowConfirm(true);
                  }}
                  className="ui-btn ui-btn-primary h-11"
                >
                  Nộp bài
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setView("result")}
                  className="ui-btn ui-btn-primary h-11"
                >
                  Xem kết quả
                </button>
              )}
            </div>

            {/* Retry button in exam review mode */}
            {isSubmitted && (
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={handleRetry}
                  disabled={isRetrying}
                  className="ui-btn ui-btn-outline h-11"
                >
                  {isRetrying ? "Đang tạo..." : "Luyện lại"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar — desktop only */}
        <div className="hidden lg:flex">
          <ExamSidebar
            questions={sidebarItems}
            currentIndex={currentIndex}
            answeredIds={answeredIds}
            onNavigate={setCurrentIndex}
          />
        </div>
      </div>

      {/* Mobile: bottom nav bubbles toggle */}
      <div className="fixed bottom-0 inset-x-0 lg:hidden bg-white border-t border-slate-200 px-4 py-2 overflow-x-auto">
        <div className="flex gap-1.5 min-w-max">
          {sidebarItems.map((item, idx) => {
            const state =
              idx === currentIndex
                ? "bg-blue-600 text-white"
                : answeredIds.has(item.id)
                ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                : "bg-white text-slate-600 border border-slate-200";
            return (
              <button
                key={item.id}
                type="button"
                aria-label={`Câu ${item.label}${answeredIds.has(item.id) ? ", đã trả lời" : ", chưa trả lời"}`}
                aria-current={idx === currentIndex || undefined}
                onClick={() => setCurrentIndex(idx)}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${state}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Confirm submit dialog */}
      {showConfirm && (
        <ConfirmDialog
          answeredCount={answeredCount}
          totalCount={total}
          isSubmitting={isSubmitting}
          submitError={submitError}
          onConfirm={handleConfirmSubmit}
          onCancel={() => {
            if (!isSubmitting) setShowConfirm(false);
          }}
        />
      )}
    </div>
  );
}
