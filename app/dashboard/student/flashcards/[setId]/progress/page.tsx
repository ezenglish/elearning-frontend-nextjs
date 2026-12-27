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

const MODE_LABELS: Record<string, string> = {
  flashcard: "Lật thẻ",
  learn: "Học theo câu hỏi",
  write: "Viết",
  match: "Ghép cặp",
  test: "Kiểm tra",
  manual: "Tự đánh dấu đã thuộc",
};

/** Local yyyy-mm-dd, the format <input type="date"> uses. */
function toLocalDay(value: string) {
  return new Date(value).toLocaleDateString("sv-SE");
}

export default function ProgressPage({ params }: PageProps) {
  const { setId } = use(params);
  const [progress, setProgress] = useState<StudySetProgress>();
  const [history, setHistory] = useState<StudyHistoryItem[]>([]);
  const [filters, setFilters] = useState({ date: "", mode: "" });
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
          flashcardService.getStudyHistory(setId).catch((err) => {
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
      history.filter(
        (item) =>
          (!filters.date || toLocalDay(item.created_at) === filters.date) &&
          (!filters.mode || item.study_mode === filters.mode)
      ),
    [filters.date, filters.mode, history],
  );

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
            <p className="mt-1 text-sm text-slate-500">Thống kê học tập và 100 lượt trả lời gần nhất.</p>
          </div>

          {loadError ? (
            <ErrorState message={loadError} onRetry={() => setRetryKey((key) => key + 1)} />
          ) : null}

          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            {[
              ["Từ đã thuộc", progress?.mastered_terms ?? "–"],
              ["Từ chưa thuộc", progress?.learning_terms ?? "–"],
              ["Cần ôn lại", progress?.need_review ?? "–"],
              ["Tỉ lệ đúng", progress ? `${Number(progress.accuracy)}%` : "–"],
            ].map(([label, value]) => (
              <div key={label} className="soft-card p-5 ">
                <p className="text-xs font-bold text-slate-500">{label}</p>
                <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
              </div>
            ))}
          </div>

          <section className="soft-card p-6 ">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <h2 className="text-lg font-bold text-slate-900">Lịch sử học</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input type="date" aria-label="Lọc theo ngày" value={filters.date} onChange={(event) => setFilters((current) => ({ ...current, date: event.target.value }))} className="ui-field" />
                <select aria-label="Lọc theo cách học" value={filters.mode} onChange={(event) => setFilters((current) => ({ ...current, mode: event.target.value }))} className="ui-field">
                  <option value="">Mọi cách học</option>
                  {Object.entries(MODE_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="text-xs text-slate-500">
                  <tr><th className="py-3">Ngày</th><th>Từ</th><th>Cách học</th><th>Kết quả</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((item) => (
                    <tr key={item.history_id} className="text-slate-700">
                      <td className="py-3">{new Date(item.created_at).toLocaleDateString("vi-VN")}</td>
                      <td>{item.study_terms.term}</td>
                      <td>{MODE_LABELS[item.study_mode] ?? item.study_mode}</td>
                      <td className={item.is_correct ? "text-emerald-800" : "text-red-700"}>{item.is_correct ? "Đúng" : "Sai"}</td>
                    </tr>
                  ))}
                  {!filteredHistory.length && <tr><td colSpan={4} className="py-8 text-center text-slate-500">Chưa có lịch sử học.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
