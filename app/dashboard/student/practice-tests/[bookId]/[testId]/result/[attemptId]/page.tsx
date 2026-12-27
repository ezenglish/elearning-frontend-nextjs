"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useResult } from "@/hooks/practice/useResult";
import { STUDENT_ROUTES } from "@/constants/routes";
import { AlertCircle } from "lucide-react";
import { NoteBox } from "@/components/exam-room/QuestionTools";
import { Progress } from "@/components/ui/progress";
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
      <div className="flex h-screen items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-3xl space-y-4">
          <Skeleton className="h-10 w-1/3 mx-auto" />
          <div className="grid grid-cols-2 gap-4 mt-8">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full mt-4" />
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="flex h-screen items-center justify-center p-6 bg-gray-50">
        <div className="text-center text-red-700 bg-white p-8 rounded-xl shadow-sm border">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-700" />
          <p className="text-lg font-medium">{error || "Không thể tải kết quả bài thi"}</p>
          <Button onClick={() => window.location.reload()} variant="outline" className="mt-4">
            Thử lại
          </Button>
        </div>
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
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <section className="soft-card p-5 sm:p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            {isRetry
              ? "Kết quả làm lại câu sai"
              : result.skill_name
                ? `Kết quả luyện dạng câu: ${result.skill_name}`
                : "Kết quả bài thi"}
          </h1>
          <p className="mt-1 text-slate-600">{meta?.title || "Bài thi TOEIC"}</p>
          {isShort && (
            <p className="mt-6 text-lg text-slate-900">
              Bạn làm đúng <strong>{result.total.correct}</strong>/{result.total.total} câu.{" "}
              {wrongLeft > 0
                ? `Đề này còn ${wrongLeft} câu sai cần làm lại.`
                : "Đề này không còn câu sai nào."}
            </p>
          )}

          {!isShort && (
          <div className="mt-6 grid gap-6 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
            <div>
              <p className="flex items-baseline gap-2">
                <span className="text-6xl font-bold tracking-tight text-primary">{result.score ?? "–"}</span>
                <span className="text-lg text-slate-600">
                  {result.score !== null ? `/ ${result.max_score}` : "Chưa quy đổi"}
                </span>
              </p>
              <p className="mt-2 max-w-xs text-sm text-slate-600">
                {result.score !== null
                  ? "Tổng điểm Listening và Reading. Phần làm đủ 100 câu tính theo bảng quy đổi tham khảo, phần làm ít hơn tính 5 điểm mỗi câu đúng."
                  : "Bài này không có điểm quy đổi."}
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {[
                { name: "Listening", data: result.listening },
                { name: "Reading", data: result.reading },
              ].map(({ name, data }) => (
                <div key={name}>
                  <p className="flex items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-900">{name}</span>
                    {data.score !== null ? (
                      <span>
                        <span className="text-2xl font-bold text-slate-900">{data.score}</span>
                        <span className="text-sm text-slate-600"> / {data.max_score}</span>
                      </span>
                    ) : (
                      <span className="text-sm text-slate-600">{data.total ? "Chưa quy đổi" : "Không làm phần này"}</span>
                    )}
                  </p>
                  <Progress
                    className="mt-2"
                    aria-label={`${name}: số câu đúng`}
                    value={data.total ? (data.correct / data.total) * 100 : 0}
                  />
                  {data.total > 0 && (
                    <p className="mt-1.5 text-sm text-slate-600">
                      Đúng {data.correct}/{data.total} câu
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
          )}

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-5 sm:grid-cols-4">
            {[
              ["Độ chính xác", `${result.total.accuracy}%`],
              ["Đúng", result.total.correct],
              ["Sai", result.total.wrong],
              ["Bỏ qua", result.total.skipped],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="text-xl font-bold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>

          {/* One primary button: the next useful step. */}
          <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:flex-wrap">
            {actions.map((action, index) => (
              <Button
                key={action.label}
                variant={index === 0 ? "default" : "outline"}
                className="h-12 text-base"
                onClick={action.onClick}
                disabled={opening}
              >
                {action.label}
              </Button>
            ))}
            <Button
              variant="ghost"
              className="h-12 text-base sm:ml-auto"
              onClick={() => router.push(STUDENT_ROUTES.PRACTICE_BOOK(params.bookId))}
            >
              Về danh sách đề
            </Button>
          </div>
        </section>

        <section className="soft-card p-5 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">Kết quả theo từng part</h2>
          <ul className="mt-3 divide-y divide-border">
            {result.parts.map((part) => (
              <li
                key={part.part}
                className="grid grid-cols-[4rem_1fr_auto] items-center gap-3 py-3 sm:grid-cols-[4rem_6rem_1fr_5rem_3.5rem] sm:gap-4"
              >
                <span className="font-semibold text-slate-900">Part {part.part}</span>
                <span className="hidden text-sm capitalize text-slate-600 sm:block">{part.section}</span>
                <Progress value={part.accuracy} aria-label={`Tỉ lệ đúng Part ${part.part}`} />
                <span className="hidden text-right text-sm tabular-nums text-slate-600 sm:block">
                  {part.correct}/{part.total} câu
                </span>
                <span className="text-right font-bold tabular-nums text-slate-900">{part.accuracy}%</span>
              </li>
            ))}
          </ul>
        </section>

        {marks && (
          <section className="soft-card p-5 sm:p-8">
            <NoteBox
              label="Ghi chú cho đề này"
              value={marks.test_note}
              onSave={(content) => reviewService.saveTestNote(params.testId, content)}
            />
          </section>
        )}
      </div>
    </div>
  );
}
