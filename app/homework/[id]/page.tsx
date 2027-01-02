"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight, CircleAlert, ClipboardCheck, Grid3x3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/dashboard/ErrorState";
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
import { flattenQuestions } from "@/components/homework/flatten-questions";
import ExamQuestionContent, {
  ExamQuestionContext,
  type ExamQuestion,
} from "@/components/homework/ExamQuestionContent";
import ExamResultPanel from "@/components/homework/ExamResultPanel";

/* ──────────────────────────────────────────────────────────────
   Types
────────────────────────────────────────────────────────────── */
type PageProps = { params: Promise<{ id: string }> };
type ViewState = "loading" | "error" | "exam" | "result";

type SaveBadge = "idle" | "saving" | "saved" | "error";

/** Build sidebar bubble entries */
function buildSidebarItems(
  questions: (ExamQuestion & { _correctOptionId?: string })[]
) {
  return questions.map((q, _idx) => ({
    id: q.id,
    partNo: q.partNo,
    partTitle: q.partTitle,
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
    <Modal
      title={submitError ? "Chưa nộp được bài" : "Nộp bài?"}
      description={
        submitError
          ? "Đáp án của bạn vẫn được giữ. Kiểm tra mạng rồi nộp lại."
          : `${
              unanswered > 0 ? `Bạn còn ${unanswered} câu chưa trả lời.` : `Bạn đã trả lời đủ ${totalCount} câu.`
            } Sau khi nộp, bạn không thể sửa đáp án.`
      }
      icon={submitError ? CircleAlert : ClipboardCheck}
      tone={submitError ? "red" : "blue"}
      onClose={onCancel}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Xem lại
          </Button>
          <Button type="button" variant="success" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? "Đang nộp bài..." : submitError ? "Nộp lại" : "Nộp bài"}
          </Button>
        </>
      }
    >
      {submitError ? (
        <p role="alert" className="text-sm text-red-700">
          {submitError}
        </p>
      ) : null}
    </Modal>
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
      <div role="status" className="min-h-dvh bg-[var(--background)]">
        <span className="sr-only">Đang tải bài tập...</span>
        <div className="h-16 bg-blue-950" />
        <div className="mx-auto grid max-w-[1440px] gap-6 p-4 lg:grid-cols-2 lg:p-8">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  /* ──────────────────────────────────────
     RENDER — Error
  ────────────────────────────────────── */
  if (view === "error") {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-16">
        <h1 className="text-xl font-bold text-slate-900">Không tải được bài tập</h1>
        <ErrorState message={loadError ?? "Vui lòng thử lại."} onRetry={() => initPage()} />
        <Link href="/dashboard/student/my-courses" className="ui-btn ui-btn-outline">
          Về Lớp học của tôi
        </Link>
      </div>
    );
  }

  /* ──────────────────────────────────────
     RENDER — Result
  ────────────────────────────────────── */
  if (view === "result") {
    return (
      <div className="min-h-dvh bg-[var(--background)]">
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

  const results = isSubmitted
    ? Object.fromEntries(questions.map((q) => [q.id, Boolean(answers[q.id]) && answers[q.id] === q._correctOptionId]))
    : undefined;
  const attemptLabel =
    attempt?.attempt_type === "practice" ? `Luyện tập lần ${attempt.attempt_no}` : "Bài chính thức";

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--background)]">
      <ExamHeader
        title={assignment?.title ?? "Bài tập"}
        subtitle={isSubmitted ? "Chế độ xem lại đáp án" : attemptLabel}
        startedAtMs={examStartMs}
        answeredCount={answeredCount}
        totalCount={total}
        onSubmit={() => {
          setSubmitError(null);
          setShowConfirm(true);
        }}
        review={
          results
            ? {
                correct: Object.values(results).filter(Boolean).length,
                score: submitResult?.score ?? history.official?.score ?? null,
                onClose: () => setView("result"),
              }
            : undefined
        }
      />

      <main className="mx-auto grid w-full max-w-[1440px] flex-1 content-start items-start gap-x-6 gap-y-4 p-4 lg:grid-cols-2 lg:px-8 lg:py-6">
        {currentQuestion ? (
          <>
            <ExamQuestionContext question={currentQuestion} />
            <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <ExamQuestionContent
                key={currentQuestion.id}
                question={currentQuestion}
                hideContext
                selectedOptionId={answers[currentQuestion.id] ?? null}
                showResult={isSubmitted ?? false}
                correctOptionId={currentQuestion._correctOptionId}
                onSelect={handleSelect}
              />
            </div>
          </>
        ) : null}

        <section id="danh-sach-cau" className="soft-card scroll-mt-24 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">
              {isSubmitted ? "Danh sách câu" : `Đã trả lời ${answeredCount}/${total}`}
            </h2>
            <SaveBadgeUI status={saveBadge} />
          </div>
          <ExamSidebar
            questions={sidebarItems}
            currentIndex={currentIndex}
            answeredIds={answeredIds}
            results={results}
            onNavigate={(index) => {
              setCurrentIndex(index);
              window.scrollTo({ top: 0 });
            }}
          />
          {isSubmitted ? (
            <button type="button" onClick={handleRetry} disabled={isRetrying} className="ui-btn ui-btn-outline mt-5">
              {isRetrying ? "Đang tạo bài luyện..." : "Luyện lại"}
            </button>
          ) : null}
        </section>
      </main>

      <footer className="sticky bottom-0 z-30 border-t border-border bg-white">
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 lg:px-8 lg:py-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="ui-btn ui-btn-outline"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Trước
          </button>
          <button
            type="button"
            onClick={() => document.getElementById("danh-sach-cau")?.scrollIntoView({ block: "start" })}
            className="ui-btn ui-btn-ghost !px-2 lg:hidden"
          >
            <Grid3x3 className="h-5 w-5" aria-hidden="true" />
            Câu {currentIndex + 1}/{total}
          </button>
          <span className="hidden text-sm tabular-nums text-slate-600 lg:inline">
            Câu {currentIndex + 1}/{total}
          </span>
          {currentIndex < total - 1 ? (
            <button type="button" onClick={() => setCurrentIndex((i) => i + 1)} className="ui-btn ui-btn-primary">
              Sau
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          ) : isSubmitted ? (
            <button type="button" onClick={() => setView("result")} className="ui-btn ui-btn-primary">
              Xem kết quả
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSubmitError(null);
                setShowConfirm(true);
              }}
              className="ui-btn ui-btn-success"
            >
              Nộp bài
            </button>
          )}
        </div>
      </footer>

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
