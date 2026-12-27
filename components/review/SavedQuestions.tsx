"use client";

import { useCallback, useState } from "react";
import DataState from "@/components/dashboard/DataState";
import { PartFilter } from "@/components/review/PartFilter";
import { ReviewQuestionCard } from "@/components/review/ReviewQuestionCard";
import { Pager } from "@/components/ui/pager";
import { TOEIC_PARTS } from "@/constants/exam-duration";
import { STUDENT_ROUTES } from "@/constants/routes";
import { usePagedList } from "@/hooks/usePagedList";
import { reviewService } from "@/services/review.service";

const PARTS = TOEIC_PARTS.map((part) => ({ part_no: part.id }));

export function SavedQuestions() {
  const [part, setPart] = useState<number>();
  const load = useCallback((page: number) => reviewService.getBookmarks({ page, limit: 10, part }), [part]);
  const { result, error, loading, page, setPage } = usePagedList(load);

  if (!result || (result.meta.total === 0 && part === undefined)) {
    return (
      <div className="soft-card">
        <DataState
          loading={loading}
          error={error}
          empty="Chưa có câu nào được lưu."
          hint="Bấm “Lưu câu” khi luyện tập hoặc xem lại bài, câu đó sẽ hiện ở đây."
          action={{ label: "Xem bài đã làm", href: STUDENT_ROUTES.PRACTICE_HISTORY }}
        />
      </div>
    );
  }

  return (
    <section>
      <PartFilter parts={PARTS} value={part} onChange={setPart} />
      {error && <p role="alert" className="mt-3 text-sm text-red-800">{error}</p>}
      {result.data.length === 0 && !loading ? (
        <p className="mt-6 text-center text-slate-600">
          {part === undefined ? "Không còn câu nào ở trang này." : `Bạn chưa lưu câu nào của Part ${part}.`}
        </p>
      ) : (
        <div className={`mt-4 space-y-3 ${loading ? "opacity-60" : ""}`}>
          {result.data.map((item) => (
            // An unsaved card stays until the list loads again, so a wrong click can be undone.
            <ReviewQuestionCard key={item.question_id} item={item} />
          ))}
        </div>
      )}
      <Pager page={page} totalPages={result.meta.totalPages} onChange={setPage} disabled={loading} />
    </section>
  );
}
