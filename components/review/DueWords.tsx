"use client";

import Link from "next/link";
import DataState from "@/components/dashboard/DataState";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useApiData } from "@/hooks/useApiData";
import { flashcardService } from "@/services/flashcard";

const loadDue = () => flashcardService.getDueTerms(20);

export function DueWords() {
  const { data, error, loading } = useApiData(loadDue);

  if (!data || data.total === 0) {
    return (
      <div className="soft-card">
        <DataState
          loading={loading}
          error={error}
          empty="Hôm nay không có từ nào cần ôn."
          hint="Học một bộ thẻ, hệ thống sẽ nhắc lại từng từ đúng lúc bạn sắp quên."
          action={{ label: "Mở Flashcards", href: STUDENT_ROUTES.FLASHCARDS }}
        />
      </div>
    );
  }

  return (
    <section className="soft-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{data.total} từ cần ôn</h2>
          <p className="text-sm text-slate-600">Gom từ mọi bộ thẻ, từ quá hạn lâu nhất đứng trước.</p>
        </div>
        <Link href={STUDENT_ROUTES.REVIEW_WORDS} className="ui-btn ui-btn-primary ui-btn-lg">
          Ôn {Math.min(data.total, 20)} từ
        </Link>
      </div>
      <ul className="mt-4 divide-y divide-border">
        {data.terms.map((term) => (
          <li key={term.term_id} className="flex items-baseline justify-between gap-4 py-2.5">
            <span className="min-w-0 break-words font-semibold text-slate-900">{term.term}</span>
            <span className="shrink-0 text-right text-sm text-slate-600">{term.study_set_title}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
