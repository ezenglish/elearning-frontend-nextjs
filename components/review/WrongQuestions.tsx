"use client";

import { useCallback, useState } from "react";
import DataState from "@/components/dashboard/DataState";
import { PartFilter } from "@/components/review/PartFilter";
import { ReviewQuestionCard } from "@/components/review/ReviewQuestionCard";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/ui/pager";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useOpenAttempt } from "@/hooks/practice/useOpenAttempt";
import { usePagedList } from "@/hooks/usePagedList";
import { reviewService } from "@/services/review.service";

/** Wrong answers of every test. A question leaves the list once it is answered right. */
export function WrongQuestions() {
  const [part, setPart] = useState<number>();
  const load = useCallback((page: number) => reviewService.getWrongQuestions({ page, limit: 10, part }), [part]);
  const { result, error, loading, page, setPage } = usePagedList(load);
  const { open, opening } = useOpenAttempt();

  if (!result || result.tests.length === 0) {
    return (
      <div className="soft-card">
        <DataState
          loading={loading}
          error={error}
          empty="Chưa có câu sai."
          hint="Câu bạn chọn sai trong mọi đề sẽ được gom ở đây, làm đúng thì tự rời khỏi danh sách."
          action={{ label: "Làm một đề", href: STUDENT_ROUTES.PRACTICE_HOME }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="soft-card p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900">Làm lại theo đề</h2>
        <ul className="mt-2 divide-y divide-border">
          {result.tests.map((test) => (
            <li key={test.test_id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="font-semibold text-slate-900">{test.title || `Test ${test.test_no}`}</p>
                <p className="text-sm text-slate-600">
                  {test.book_title}, còn {test.count} câu sai
                </p>
              </div>
              <Button
                className="h-11"
                disabled={opening}
                onClick={() => open({ bookId: test.book_id, testId: test.test_id }, { mode: "retry_wrong" })}
              >
                Làm lại {test.count} câu
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">Từng câu sai</h2>
        <PartFilter parts={result.parts} value={part} onChange={setPart} />
        {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
        <div className={`mt-4 space-y-3 ${loading ? "opacity-60" : ""}`}>
          {result.data.map((item) => (
            <ReviewQuestionCard key={item.question_id} item={item} />
          ))}
        </div>
        <Pager page={page} totalPages={result.meta.totalPages} onChange={setPage} disabled={loading} />
      </section>
    </div>
  );
}
