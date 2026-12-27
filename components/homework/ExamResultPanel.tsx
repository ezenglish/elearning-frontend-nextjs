"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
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
    <li className={`flex items-center gap-4 rounded-lg px-3 py-3 ${isLatest ? "bg-primary-light" : ""}`}>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900">
          Lần {record.attempt_no}, {isPractice ? "luyện tập" : "chính thức"}
        </p>
        <p className="text-sm text-slate-600">
          {formatDate(record.submitted_at)}
          {total > 0 ? `, đúng ${correct}/${total} câu` : ""}
        </p>
      </div>
      <p className="shrink-0 text-lg font-bold tabular-nums text-slate-900">{score} điểm</p>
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
        details: [
          ["Câu đúng", `${currentResult.correct}/${currentResult.total}`],
          ["Câu sai", currentResult.total - currentResult.correct],
          ["Thời gian làm bài", currentResult.timeSpent],
        ],
      }
    : displayRecord
      ? {
          label: "Điểm chính thức",
          score: displayRecord.score ?? 0,
          details: [
            ["Câu đúng", displayRecord.total_correct ?? "—"],
            ["Tổng số câu", displayRecord.total_questions ?? "—"],
            ["Ngày nộp", formatDate(displayRecord.submitted_at)],
          ],
        }
      : null;

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 sm:py-8">
      <Link href="/dashboard/student/my-courses" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Lớp học của tôi
      </Link>
      <section className="soft-card p-5 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {currentResult ? "Bài thi đã nộp" : "Kết quả bài thi"}
        </h1>
        <p className="mt-1 text-slate-600">{assignmentTitle}</p>

        {summary ? (
          <>
            <p className="mt-6 text-sm text-slate-600">{summary.label}</p>
            <p className="flex items-baseline gap-2">
              <span className="text-6xl font-bold tracking-tight text-primary">{summary.score}</span>
              <span className="text-lg text-slate-600">/ 100</span>
            </p>
            <Progress value={summary.score} aria-label={summary.label} className="mt-4" />
            <dl className="mt-6 grid gap-4 border-t border-border pt-5 sm:grid-cols-3">
              {summary.details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-slate-600">{label}</dt>
                  <dd className="mt-0.5 font-bold text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : null}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button type="button" className="h-12 sm:flex-1" onClick={onReview}>
            Xem lại đáp án
          </Button>
          <Button type="button" variant="outline" className="h-12 sm:flex-1" onClick={onRetry} disabled={isRetrying}>
            {isRetrying ? "Đang tạo bài luyện..." : "Luyện lại"}
          </Button>
        </div>
      </section>

      {allRecords.length > 0 && (
        <section className="soft-card p-5 sm:p-6">
          <h2 className="font-bold text-slate-900">Lịch sử làm bài</h2>
          <ul className="mt-3 space-y-1">
            {allRecords.map((r) => (
              <HistoryRow key={r.attempt_id} record={r} isLatest={r.attempt_no === latestAttemptNo} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
