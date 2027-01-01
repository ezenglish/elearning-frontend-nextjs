"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AttemptRecord } from "@/types/assignment.type";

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

function HistoryRow({ record, isLatest }: { record: AttemptRecord; isLatest?: boolean }) {
  const isPractice = record.attempt_type === "practice";
  const score = record.score ?? 0;
  const total = record.total_questions ?? 0;
  const correct = record.total_correct ?? 0;

  return (
    <li className={`flex items-center gap-4 py-3.5`}>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900">
          Lần {record.attempt_no}, {isPractice ? "luyện tập" : "chính thức"}
          {isLatest ? <span className="ui-badge ml-2 bg-primary-light text-primary-hover">Mới nhất</span> : null}
        </p>
        <p className="text-sm text-slate-600">
          {formatDate(record.submitted_at)}
          {total > 0 ? `, đúng ${correct}/${total} câu` : ""}
        </p>
      </div>
      <p className="shrink-0 text-[1.25rem] font-bold tabular-nums text-slate-900">{score}</p>
    </li>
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

  const summary = currentResult
    ? {
        label: currentResult.attemptType === "official" ? "Điểm chính thức" : "Điểm luyện tập",
        score: currentResult.score,
        details: `Đúng ${currentResult.correct}/${currentResult.total} câu, làm trong ${currentResult.timeSpent}.`,
      }
    : displayRecord
      ? {
          label: "Điểm chính thức",
          score: displayRecord.score ?? 0,
          details: `Đúng ${displayRecord.total_correct ?? 0}/${displayRecord.total_questions ?? 0} câu, nộp ngày ${formatDate(displayRecord.submitted_at)}.`,
        }
      : null;

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:py-8">
      <Link href="/dashboard/student/my-courses" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Lớp học của tôi
      </Link>
      <div>
        <h1 className="text-[1.5rem] font-bold leading-8 text-slate-900">Kết quả bài tập</h1>
        <p className="text-slate-600">{assignmentTitle}</p>
      </div>
      <section className="rounded-[20px] bg-blue-950 p-5 text-white sm:px-8 sm:py-7">
        {summary ? (
          <>
            <p className="text-[1.5rem] font-bold leading-8 tabular-nums sm:text-[2.125rem] sm:leading-[2.5rem]">
              {summary.score}/100 điểm
            </p>
            <p className="mt-2 text-blue-100">
              {summary.label}. {summary.details}
            </p>
          </>
        ) : null}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button type="button" onClick={onReview}>
            Xem lại đáp án
          </Button>
          <button
            type="button"
            className="ui-btn bg-white text-slate-900 hover:bg-blue-50"
            onClick={onRetry}
            disabled={isRetrying}
          >
            {isRetrying ? "Đang tạo bài luyện..." : "Luyện lại"}
          </button>
        </div>
      </section>

      {allRecords.length > 0 && (
        <section className="soft-card p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Lịch sử làm bài</h2>
          <ul className="mt-2 divide-y divide-border">
            {allRecords.map((r) => (
              <HistoryRow key={r.attempt_id} record={r} isLatest={r.attempt_no === latestAttemptNo} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
