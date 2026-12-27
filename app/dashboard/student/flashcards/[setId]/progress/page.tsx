"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { flashcardService } from "@/services/flashcard";
import { StudyHistoryItem, StudySetProgress } from "@/types/flashcard";

type PageProps = { params: Promise<{ setId: string }> };

function valueOf(data: StudySetProgress | undefined, camel: keyof StudySetProgress, snake: keyof StudySetProgress, fallback = 0) {
  return Number(data?.[camel] ?? data?.[snake] ?? fallback);
}

function chartItems(items?: Array<{ label?: string; date?: string; value?: number; count?: number; accuracy?: number }>) {
  return items ?? [];
}

function formatDate(value?: string) {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("vi-VN");
}

export default function ProgressPage({ params }: PageProps) {
  const { setId } = use(params);
  const [progress, setProgress] = useState<StudySetProgress>();
  const [history, setHistory] = useState<StudyHistoryItem[]>([]);
  const [filters, setFilters] = useState({ date: "", studySetId: setId, mode: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    async function loadProgress() {
      setIsLoading(true);
      setLoadError("");
      let progressError: unknown;
      let historyError: unknown;
      try {
        const [progressData, historyData] = await Promise.all([
          flashcardService.getStudySetProgress(setId).catch((err) => {
            progressError = err;
            return undefined;
          }),
          flashcardService.getStudyHistory({ studySetId: setId }).catch((err) => {
            historyError = err;
            return [];
          }),
        ]);
        setProgress(progressData);
        setHistory(historyData);
        if (progressError || historyError) {
          setLoadError(
            getApiErrorMessage(
              progressError ?? historyError,
              "Không thể tải đầy đủ dữ liệu tiến độ. Vui lòng thử lại."
            )
          );
        }
      } finally {
        setIsLoading(false);
      }
    }

    loadProgress();
  }, [setId, retryKey]);

  const filteredHistory = useMemo(
    () =>
      history.filter((item) => {
        const itemDate = item.date ?? item.created_at ?? "";
        const itemMode = item.mode ?? item.learningMode ?? item.learning_mode ?? "";
        return (!filters.date || itemDate.startsWith(filters.date)) && (!filters.mode || itemMode === filters.mode);
      }),
    [filters.date, filters.mode, history],
  );

  const weeklyLearning = chartItems(progress?.weeklyLearning ?? progress?.weekly_learning);
  const accuracyChart = chartItems(progress?.accuracyChart ?? progress?.accuracy_chart);
  const learnedWords = chartItems(progress?.learnedWords ?? progress?.learned_words);

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Tiến độ" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Đang tải...</span>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          <div>
            <Link href={`/dashboard/student/flashcards/${setId}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Về bộ thẻ
                </Link>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Tiến độ học bộ thẻ</h2>
            <p className="mt-1 text-sm text-slate-500">Thống kê học tập, biểu đồ và lịch sử học.</p>
          </div>

          {loadError ? (
            <ErrorState message={loadError} onRetry={() => setRetryKey((key) => key + 1)} />
          ) : null}

          <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              ["Từ đã thuộc", valueOf(progress, "masteredWords", "mastered_words")],
              ["Từ đang học", valueOf(progress, "learningWords", "learning_words")],
              ["Cần ôn lại", valueOf(progress, "needReview", "need_review")],
              ["Tỉ lệ đúng", `${valueOf(progress, "accuracy", "accuracy")}%`],
              ["Chuỗi ngày học", `${valueOf(progress, "studyStreak", "study_streak")} ngày`],
              ["Tổng thời gian", `${valueOf(progress, "totalStudyTime", "total_study_time")} phút`],
            ].map(([label, value]) => (
              <div key={label} className="soft-card p-5 ">
                <p className="text-xs font-bold text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            {[
              ["Số từ học trong tuần", weeklyLearning, "bg-primary"],
              ["Tỉ lệ đúng theo ngày", accuracyChart, "bg-primary"],
              ["Từ đã học", learnedWords, "bg-primary"],
            ].map(([title, items, color]) => (
              <section key={String(title)} className="soft-card p-6 ">
                <h2 className="font-bold text-slate-900">{String(title)}</h2>
                {(items as ReturnType<typeof chartItems>).length === 0 ? <p className="mt-3 text-slate-600">Chưa có dữ liệu.</p> : null}
                <div className="mt-5 flex items-end gap-2">
                  {(items as ReturnType<typeof chartItems>).map((item, index) => {
                    const rawValue = item.value ?? item.count ?? item.accuracy ?? 0;
                    return (
                      <div key={`${item.label ?? item.date ?? index}`} className="flex flex-1 flex-col items-center gap-2">
                        <span className="text-xs font-semibold tabular-nums text-slate-900">{rawValue}</span>
                        <div className="flex w-full items-end rounded-t-md bg-slate-100" style={{ height: "160px" }}>
                          <div className={`w-full rounded-t-md ${String(color)}`} style={{ height: `${Math.min(100, rawValue)}%` }} />
                        </div>
                        <span className="text-xs font-bold text-slate-500">{item.label ?? item.date ?? index + 1}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <section className="soft-card p-6 ">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <h2 className="text-lg font-bold text-slate-900">Lịch sử học</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <input type="date" aria-label="Lọc theo ngày" value={filters.date} onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))} className="ui-field" />
                <input value={filters.studySetId} onChange={(event) => setFilters((current) => ({ ...current, studySetId: event.target.value }))} aria-label="Mã bộ thẻ" placeholder="Mã bộ thẻ" className="ui-field" />
                <select aria-label="Lọc theo cách học" value={filters.mode} onChange={(event) => setFilters((current) => ({ ...current, mode: event.target.value }))} className="ui-field">
                  <option value="">Mọi cách học</option>
                  <option value="learn">Học theo câu hỏi</option>
                  <option value="write">Viết</option>
                  <option value="match">Ghép cặp</option>
                  <option value="test">Kiểm tra</option>
                </select>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="text-xs text-slate-500">
                  <tr><th className="py-3">Ngày</th><th>Bộ thẻ</th><th>Cách học</th><th>Điểm</th><th>Tỉ lệ đúng</th><th>Thời gian</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((item, index) => (
                    <tr key={item.id ?? index} className="text-slate-700">
                      <td className="py-3">{formatDate(item.date ?? item.created_at)}</td>
                      <td>{item.studySet ?? item.study_set ?? item.study_set_title ?? "-"}</td>
                      <td>{item.learningMode ?? item.learning_mode ?? item.mode ?? "-"}</td>
                      <td>{item.score ?? "-"}</td>
                      <td>{item.accuracy ?? 0}%</td>
                      <td>{item.studyTime ?? item.study_time ?? 0} phút</td>
                    </tr>
                  ))}
                  {!filteredHistory.length && <tr><td colSpan={6} className="py-8 text-center text-slate-500">Chưa có lịch sử học.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
