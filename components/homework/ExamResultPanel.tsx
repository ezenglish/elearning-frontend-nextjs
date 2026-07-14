"use client";

import type { AttemptRecord } from "@/src/types/assignment.type";

interface ExamResultPanelProps {
  assignmentTitle: string;
  officialRecord: AttemptRecord | null;
  practiceRecords: AttemptRecord[];
  /** Điểm của attempt vừa nộp (nếu khác official) */
  currentResult?: {
    score: number;
    correct: number;
    total: number;
    timeSpent: string;
    attemptType: "official" | "practice";
  };
  onRetry: () => void;
  onReview: () => void;
  isRetrying: boolean;
}

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ScoreRing({ score, total }: { score: number; total: number }) {
  const radius = 52;
  const circum = 2 * Math.PI * radius;
  const pct = Math.min(1, Math.max(0, score / Math.max(total, 1)));
  const dash = pct * circum;
  const gap = circum - dash;

  const color =
    pct >= 0.8 ? "#10b981" : pct >= 0.5 ? "#f59e0b" : "#ef4444";

  return (
    <div className="relative flex h-36 w-36 items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${gap}`}
          style={{ transition: "stroke-dasharray 1s ease" }}
        />
      </svg>
      <div className="text-center">
        <p className="text-3xl font-extrabold text-slate-900" style={{ color }}>
          {score}
        </p>
        <p className="text-xs text-slate-500">/ {total}</p>
      </div>
    </div>
  );
}

function HistoryRow({ record, isLatest }: { record: AttemptRecord; isLatest?: boolean }) {
  const isPractice = record.attempt_type === "practice";
  const score = record.score ?? 0;
  const total = record.total_questions ?? 0;
  const correct = record.total_correct ?? 0;

  return (
    <div
      className={`flex items-center gap-4 rounded-xl border px-4 py-3 transition ${
        isLatest
          ? "border-[#00A667]/30 bg-[#00A667]/5"
          : "border-slate-200 bg-white"
      }`}
    >
      {/* Attempt number */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-sm font-bold text-slate-600">
        {record.attempt_no}
      </div>

      {/* Type badge */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          {isPractice ? (
            <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-700">
              Luyện tập
            </span>
          ) : (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
              Chính thức
            </span>
          )}
          <span className="text-xs text-slate-400">{formatDate(record.submitted_at)}</span>
        </div>
        {total > 0 && (
          <p className="mt-0.5 text-xs text-slate-500">
            {correct}/{total} câu đúng
          </p>
        )}
      </div>

      {/* Score */}
      <div className="shrink-0 text-right">
        <p className="text-lg font-bold text-slate-800">{score}</p>
        <p className="text-[11px] text-slate-400">điểm</p>
      </div>
    </div>
  );
}

export default function ExamResultPanel({
  assignmentTitle,
  officialRecord,
  practiceRecords,
  currentResult,
  onRetry,
  onReview,
  isRetrying,
}: ExamResultPanelProps) {
  // Determine what to show as the "main" score card
  const displayRecord =
    currentResult?.attemptType === "practice"
      ? null // show currentResult separately
      : officialRecord;

  const allRecords: AttemptRecord[] = [
    ...(officialRecord ? [officialRecord] : []),
    ...practiceRecords,
  ].sort((a, b) => a.attempt_no - b.attempt_no);

  const latestAttemptNo = Math.max(...allRecords.map((r) => r.attempt_no), 0);

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-8 px-4">
      {/* Header */}
      <div className="text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#00A667] to-[#2B6BF3] text-3xl shadow-lg shadow-[#00A667]/20">
          🎓
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          {currentResult ? "Bài thi đã nộp!" : "Kết quả bài thi"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">{assignmentTitle}</p>
      </div>

      {/* Current result card */}
      {currentResult && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="mb-4 text-center text-sm font-semibold text-slate-600">
            {currentResult.attemptType === "official"
              ? "🏆 Điểm chính thức"
              : "🏃 Điểm luyện tập"}
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <ScoreRing score={currentResult.score} total={100} />
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Câu đúng</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600">
                  {currentResult.correct}
                </p>
                <p className="text-xs text-slate-400">/ {currentResult.total}</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Câu sai</p>
                <p className="mt-1 text-2xl font-bold text-red-500">
                  {currentResult.total - currentResult.correct}
                </p>
                <p className="text-xs text-slate-400">/ {currentResult.total}</p>
              </div>
              <div className="col-span-2 rounded-xl border border-slate-100 bg-slate-50 p-3">
                <p className="text-xs text-slate-500">Thời gian làm bài</p>
                <p className="mt-1 text-lg font-bold text-slate-700">
                  {currentResult.timeSpent}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Official score (when coming from history, no current result) */}
      {!currentResult && displayRecord && (
        <div className="rounded-2xl border border-[#00A667]/20 bg-gradient-to-br from-[#00A667]/5 to-white p-6 shadow-sm">
          <p className="mb-4 text-center text-sm font-semibold text-[#00A667]">
            🏆 Điểm chính thức
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <ScoreRing score={displayRecord.score ?? 0} total={100} />
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl border border-blue-100 bg-white/80 p-3">
                <p className="text-xs text-slate-500">Câu đúng</p>
                <p className="mt-1 text-2xl font-bold text-emerald-600">
                  {displayRecord.total_correct ?? "—"}
                </p>
              </div>
              <div className="rounded-xl border border-blue-100 bg-white/80 p-3">
                <p className="text-xs text-slate-500">Tổng câu</p>
                <p className="mt-1 text-2xl font-bold text-slate-700">
                  {displayRecord.total_questions ?? "—"}
                </p>
              </div>
              <div className="col-span-2 rounded-xl border border-blue-100 bg-white/80 p-3">
                <p className="text-xs text-slate-500">Ngày nộp</p>
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {formatDate(displayRecord.submitted_at)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History */}
      {allRecords.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-bold text-slate-900">
            📋 Lịch sử làm bài
          </h2>
          <div className="space-y-2.5">
            {allRecords.map((r) => (
              <HistoryRow
                key={r.attempt_id}
                record={r}
                isLatest={r.attempt_no === latestAttemptNo}
              />
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onReview}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          Xem lại đáp án
        </button>

        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2B6BF3] to-[#00A667] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#00A667]/20 transition hover:from-[#1F5AE0] hover:to-[#008A56] disabled:opacity-60 active:scale-95"
        >
          {isRetrying ? (
            <>
              <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Đang tạo bài luyện…
            </>
          ) : (
            <>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Luyện lại
            </>
          )}
        </button>
      </div>
    </div>
  );
}
