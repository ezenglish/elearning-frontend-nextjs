"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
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
  return items?.length ? items : [
    { label: "Mon", value: 12 },
    { label: "Tue", value: 18 },
    { label: "Wed", value: 9 },
    { label: "Thu", value: 22 },
    { label: "Fri", value: 16 },
    { label: "Sat", value: 25 },
    { label: "Sun", value: 20 },
  ];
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
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Progress" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20"><div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" /></div>
      ) : (
        <div className="space-y-6">
          <div>
            <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">← Study Set Detail</Link>
            <h1 className="mt-2 text-3xl font-black text-slate-900">Progress</h1>
            <p className="mt-1 text-sm text-slate-500">Thống kê học tập, biểu đồ và lịch sử học.</p>
          </div>

          {loadError ? (
            <div
              role="alert"
              className="flex flex-col items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={() => setRetryKey((key) => key + 1)}
                className="shrink-0 rounded-lg border border-amber-200 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
              >
                Thử lại
              </button>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
            {[
              ["Mastered Words", valueOf(progress, "masteredWords", "mastered_words")],
              ["Learning Words", valueOf(progress, "learningWords", "learning_words")],
              ["Need Review", valueOf(progress, "needReview", "need_review")],
              ["Accuracy", `${valueOf(progress, "accuracy", "accuracy")}%`],
              ["Study Streak", `${valueOf(progress, "studyStreak", "study_streak")} ngày`],
              ["Total Study Time", `${valueOf(progress, "totalStudyTime", "total_study_time")} phút`],
            ].map(([label, value]) => (
              <div key={label} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
                <p className="text-xs font-bold uppercase text-slate-400">{label}</p>
                <p className="mt-2 text-2xl font-black text-slate-900">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            {[
              ["Weekly Learning", weeklyLearning, "bg-blue-500"],
              ["Accuracy", accuracyChart, "bg-emerald-500"],
              ["Learned Words", learnedWords, "bg-violet-500"],
            ].map(([title, items, color]) => (
              <section key={String(title)} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h2 className="font-bold text-slate-900">{String(title)}</h2>
                <div className="mt-5 flex h-48 items-end gap-3">
                  {(items as ReturnType<typeof chartItems>).map((item, index) => {
                    const rawValue = item.value ?? item.count ?? item.accuracy ?? 0;
                    return (
                      <div key={`${item.label ?? item.date ?? index}`} className="flex flex-1 flex-col items-center gap-2">
                        <div className="flex w-full items-end rounded-t-xl bg-slate-100" style={{ height: "160px" }}>
                          <div className={`w-full rounded-t-xl ${String(color)}`} style={{ height: `${Math.min(100, rawValue)}%` }} />
                        </div>
                        <span className="text-[10px] font-bold text-slate-400">{item.label ?? item.date ?? index + 1}</span>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <h2 className="text-lg font-bold text-slate-900">Study History</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <input type="date" value={filters.date} onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                <input value={filters.studySetId} onChange={(event) => setFilters((current) => ({ ...current, studySetId: event.target.value }))} placeholder="Study Set" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                <select value={filters.mode} onChange={(event) => setFilters((current) => ({ ...current, mode: event.target.value }))} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                  <option value="">All Mode</option>
                  <option value="learn">Learn</option>
                  <option value="write">Write</option>
                  <option value="match">Match</option>
                  <option value="test">Test</option>
                </select>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="text-xs uppercase text-slate-400">
                  <tr><th className="py-3">Date</th><th>Study Set</th><th>Learning Mode</th><th>Score</th><th>Accuracy</th><th>Study Time</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((item, index) => (
                    <tr key={item.id ?? index} className="text-slate-700">
                      <td className="py-3">{item.date ?? item.created_at ?? "-"}</td>
                      <td>{item.studySet ?? item.study_set ?? item.study_set_title ?? "-"}</td>
                      <td>{item.learningMode ?? item.learning_mode ?? item.mode ?? "-"}</td>
                      <td>{item.score ?? "-"}</td>
                      <td>{item.accuracy ?? 0}%</td>
                      <td>{item.studyTime ?? item.study_time ?? 0} phút</td>
                    </tr>
                  ))}
                  {!filteredHistory.length && <tr><td colSpan={6} className="py-8 text-center text-slate-400">Chưa có lịch sử học.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}