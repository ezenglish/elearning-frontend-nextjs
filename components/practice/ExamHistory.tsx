"use client";

import Link from "next/link";
import { useCallback } from "react";
import DataState from "@/components/dashboard/DataState";
import { ScoreChart } from "@/components/practice/ScoreChart";
import { Pager } from "@/components/ui/pager";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useApiData } from "@/hooks/useApiData";
import { usePagedList } from "@/hooks/usePagedList";
import { formatDateTime, formatDuration, getAttemptLabel } from "@/lib/attempt-label";
import { reviewService } from "@/services/review.service";

/** Every finished attempt of the student, with the scores of full exams over time. */
export function ExamHistory() {
  const progress = useApiData(reviewService.getExamProgress);
  const load = useCallback((page: number) => reviewService.getExamHistory({ page, limit: 15 }), []);
  const { result, error, loading, page, setPage } = usePagedList(load);
  const scores = progress.data ?? [];

  return (
    <div className="space-y-6">
      {(result?.meta.total ?? 0) > 0 && (
        <section className="soft-card p-5 sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">Điểm theo thời gian</h2>
          {scores.length > 1 ? (
            <ScoreChart scores={scores} />
          ) : (
            <p role={progress.error ? "alert" : undefined} className="mt-2 text-sm text-slate-600">
              {progress.error ||
                (progress.loading
                  ? "Đang tải..."
                  : scores.length === 1
                    ? `Bạn có 1 bài thi thử đủ 7 part, được ${scores[0].score} điểm. Làm thêm một bài để thấy điểm thay đổi.`
                    : "Làm một bài thi thử đủ 7 part để thấy điểm thay đổi theo thời gian.")}
            </p>
          )}
        </section>
      )}

      <section className="soft-card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Bài đã nộp</h2>
        {result && result.data.length > 0 ? (
          <>
            <ul className={`mt-2 divide-y divide-border ${loading ? "opacity-60" : ""}`}>
              {result.data.map((item) => (
                <li key={item.attempt_id}>
                  <Link
                    href={STUDENT_ROUTES.PRACTICE_MOCK_RESULT(item.test.book_id, item.test.test_id, item.attempt_id)}
                    className="group flex items-center justify-between gap-4 py-3"
                  >
                    <span className="min-w-0">
                      <span className="block font-semibold text-slate-900 group-hover:text-primary-hover">
                        {item.test.title || `${item.test.book_title}, Test ${item.test.test_no}`}
                      </span>
                      <span className="block text-sm text-slate-600">
                        {getAttemptLabel(item.mode, item.selected_parts, item.skill_name)}
                        {item.submitted_at ? `, ${formatDateTime(item.submitted_at)}` : ""}
                        {item.time_spent_seconds ? `, ${formatDuration(item.time_spent_seconds)}` : ""}
                      </span>
                    </span>
                    <span className="shrink-0 text-right">
                      {item.score !== null && item.mode === "exam" ? (
                        <span className="block font-semibold tabular-nums text-slate-900">{item.score} điểm</span>
                      ) : null}
                      <span className="block text-sm tabular-nums text-slate-600">{item.total_correct ?? 0} câu đúng</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Pager page={page} totalPages={result.meta.totalPages} onChange={setPage} disabled={loading} />
            {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
          </>
        ) : (
          <DataState
            loading={loading}
            error={error}
            empty="Bạn chưa nộp bài nào."
            hint="Làm một đề ở tab Theo đề, kết quả sẽ hiện ở đây."
            action={{ label: "Chọn đề", href: STUDENT_ROUTES.PRACTICE_HOME }}
          />
        )}
      </section>
    </div>
  );
}
