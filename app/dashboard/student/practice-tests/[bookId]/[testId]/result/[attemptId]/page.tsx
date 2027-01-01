"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useResult } from "@/hooks/practice/useResult";
import { STUDENT_ROUTES } from "@/constants/routes";
import { LISTENING_TONE, READING_TONE, partTone } from "@/constants/tones";
import ErrorState from "@/components/dashboard/ErrorState";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { NoteBox } from "@/components/exam-room/QuestionTools";
import { Progress } from "@/components/ui/progress";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { useOpenAttempt } from "@/hooks/practice/useOpenAttempt";
import { useQuestionMarks } from "@/hooks/practice/useQuestionMarks";
import { weakestPart } from "@/lib/exam-room";
import { reviewService } from "@/services/review.service";

export default function ResultPage(props: {
  params: Promise<{ bookId: string; testId: string; attemptId: string }>;
}) {
  const params = use(props.params);
  const router = useRouter();
  
  const { meta } = useExamTest(params.testId, undefined, undefined, true);
  const { data: result, loading, error } = useResult(params.attemptId);
  const { marks } = useQuestionMarks(params.testId);
  const { open, opening } = useOpenAttempt();

  if (loading) {
    return (
      <div role="status" className="mx-auto max-w-[1200px] space-y-5 px-4 py-8 sm:px-6">
        <span className="sr-only">Đang tải kết quả...</span>
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-56 rounded-[20px]" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <ErrorState message={error || "Không tải được kết quả bài thi."} onRetry={() => window.location.reload()} />
      </div>
    );
  }

  const isRetry = result.mode === "retry_wrong";
  /** A few chosen questions: no scaled score and no weakest part. */
  const isShort = isRetry || Boolean(result.skill_name);
  const weakest = isShort ? null : weakestPart(result.parts);
  const wrongLeft = result.open_wrong_count;

  const actions = [
    wrongLeft > 0 && {
      label: `Làm lại câu sai (${wrongLeft})`,
      onClick: () => open(params, { mode: "retry_wrong" as const }),
    },
    {
      label: "Xem lại bài làm",
      onClick: () => router.push(STUDENT_ROUTES.PRACTICE_REVIEW(params.bookId, params.testId, params.attemptId)),
    },
    weakest && {
      label: `Luyện Part yếu nhất (Part ${weakest.part})`,
      onClick: () => open(params, { mode: "practice" as const, selectedParts: [weakest.part] }),
    },
  ].filter((action) => !!action);

  return (
    <div className="min-h-dvh bg-[var(--background)] px-4 py-6 sm:px-6 lg:py-8">
      <main className="mx-auto max-w-[1200px] space-y-5">
        <div>
          <Link
            href={STUDENT_ROUTES.PRACTICE_BOOK(params.bookId)}
            className="focus-ring mb-2 inline-flex min-h-10 items-center gap-1 rounded-lg text-sm font-semibold text-primary-hover hover:underline"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Danh sách đề
          </Link>
          <h1 className="text-[1.5rem] font-bold leading-8 text-slate-900">
            {isRetry
              ? "Kết quả làm lại câu sai"
              : result.skill_name
                ? `Kết quả luyện dạng câu: ${result.skill_name}`
                : "Kết quả bài thi"}
          </h1>
          <p className="text-slate-600">{meta?.title || "Bài thi TOEIC"}</p>
        </div>

        <section className="grid gap-6 rounded-[20px] bg-blue-950 p-5 text-white sm:px-8 sm:py-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
          <div className="min-w-0">
            <p className="text-[2.125rem] font-bold leading-[2.5rem] tabular-nums">
              {isShort ? (
                <>
                  <RollingNumber value={result.total.correct} />/{result.total.total} câu đúng
                </>
              ) : result.score !== null ? (
                <>
                  <RollingNumber value={result.score} />/{result.max_score}
                </>
              ) : (
                "Chưa quy đổi điểm"
              )}
            </p>
            <p className="mt-2 max-w-md text-blue-100">
              {isShort
                ? wrongLeft > 0
                  ? `Đề này còn ${wrongLeft} câu sai cần làm lại.`
                  : "Đề này không còn câu sai nào."
                : result.score !== null
                  ? "Tổng điểm Listening và Reading. Phần đủ 100 câu tính theo bảng quy đổi tham khảo, phần ít hơn tính 5 điểm mỗi câu đúng."
                  : "Bài này không có điểm quy đổi."}
            </p>
            {/* One primary button: the next useful step. */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {actions.map((action, index) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={action.onClick}
                  disabled={opening}
                  className={`ui-btn ${index === 0 ? "ui-btn-primary" : "bg-white text-slate-900 hover:bg-blue-50"}`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>

          {isShort ? null : (
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { name: "Listening", tone: LISTENING_TONE, data: result.listening },
                { name: "Reading", tone: READING_TONE, data: result.reading },
              ].map(({ name, tone, data }) => (
                <div key={name} data-tone={tone} className="rounded-xl bg-tone-soft p-4 text-slate-900">
                  <p className="text-sm font-semibold text-tone">{name}</p>
                  <p className="text-[1.25rem] font-bold leading-7 tabular-nums">
                    {data.total === 0
                      ? "Không làm"
                      : data.score !== null
                        ? `${data.score}/${data.max_score}`
                        : "Chưa quy đổi"}
                  </p>
                  {data.total > 0 ? (
                    <p className="text-sm text-slate-700">
                      Đúng {data.correct}/{data.total} câu
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_368px]">
          <section className="soft-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Kết quả theo từng Part</h2>
            <ul className="mt-2 divide-y divide-border">
              {result.parts.map((part) => (
                <li key={part.part} data-tone={partTone(part.part)} className="flex items-center gap-3 py-3.5 sm:gap-4">
                  <span className="w-14 shrink-0 font-semibold text-slate-900">Part {part.part}</span>
                  <Progress
                    value={part.accuracy}
                    indicatorClassName="bar-grow"
                    aria-label={`Tỉ lệ đúng Part ${part.part}`}
                  />
                  <span className="w-20 shrink-0 text-right text-sm tabular-nums text-slate-600">
                    {part.correct}/{part.total} câu
                  </span>
                  <span className="w-12 shrink-0 text-right font-semibold tabular-nums text-slate-900">{Math.round(part.accuracy)}%</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="space-y-5">
            <section className="soft-card p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">Tổng quan</h2>
              <dl className="mt-4 space-y-3">
                {[
                  ["Độ chính xác", `${result.total.accuracy}%`, "text-slate-900"],
                  ["Đúng", result.total.correct, "text-emerald-700"],
                  ["Sai", result.total.wrong, "text-red-700"],
                  ["Bỏ qua", result.total.skipped, "text-slate-900"],
                ].map(([label, value, color]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <dt className="text-slate-600">{label}</dt>
                    <dd className={`font-semibold tabular-nums ${color}`}>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
            {marks ? (
              <section className="soft-card p-5 sm:p-6">
                <NoteBox
                  label="Ghi chú cho đề này"
                  value={marks.test_note}
                  onSave={(content) => reviewService.saveTestNote(params.testId, content)}
                />
              </section>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}
