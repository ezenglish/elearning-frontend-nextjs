"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { flashcardService } from "@/services/flashcard";
import { StudySet, StudyStatistics } from "@/types/flashcard";

type SortBy = "newest" | "title" | "terms-desc" | "terms-asc";

function formatLastStudied(date?: string) {
  if (!date) return "Chưa học";
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(date));
}

function getProgress(set: StudySet) {
  const raw = (set as StudySet & { progress?: number; mastered_terms?: number }).progress;
  if (typeof raw === "number") return Math.min(100, Math.max(0, raw));
  const mastered = (set as StudySet & { mastered_terms?: number }).mastered_terms ?? 0;
  return set.total_terms ? Math.round((mastered / set.total_terms) * 100) : 0;
}

function getAuthor(set: StudySet) {
  return (set as StudySet & { author?: string; teacher_name?: string; created_by?: string }).author
    ?? (set as StudySet & { teacher_name?: string }).teacher_name
    ?? (set as StudySet & { created_by?: string }).created_by
    ?? "Elearning";
}

function statValue(stats: StudyStatistics | undefined, camel: keyof StudyStatistics, snake: keyof StudyStatistics, fallback = 0) {
  return Number(stats?.[camel] ?? stats?.[snake] ?? fallback);
}

export default function StudentFlashcardsPage() {
  const [studySets, setStudySets] = useState<StudySet[]>([]);
  const [statistics, setStatistics] = useState<StudyStatistics>();
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("title");
  const [filter, setFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  const loadStatistics = useCallback(async () => {
    try {
      setStatsError("");
      const data = await flashcardService.getStudyStatistics();
      setStatistics(data);
    } catch (error) {
      console.error("Failed to load study statistics", error);
      setStatsError(
        getApiErrorMessage(error, "Không thể tải thống kê học tập.")
      );
    }
  }, []);

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  useEffect(() => {
    let cancelled = false;
    const timeout = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        const data = await flashcardService.getPublicStudySets(keyword, 1, 50);
        if (!cancelled) setStudySets(data);
      } catch (error) {
        console.error("Failed to load study sets", error);
        if (!cancelled) {
          setLoadError(
            getApiErrorMessage(error, "Không thể tải danh sách study set. Vui lòng thử lại.")
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [keyword, retryKey]);

  const continueLearning = statistics?.continueLearning ?? statistics?.continue_learning ?? studySets.find((set) => getProgress(set) > 0) ?? studySets[0];
  const favoriteStudySets = statistics?.favoriteStudySets ?? statistics?.favorite_study_sets ?? studySets.slice(0, 2);
  const recentlyStudied = statistics?.recentlyStudied ?? statistics?.recently_studied ?? studySets.slice(0, 3);

  const filteredSets = useMemo(() => {
    return [...studySets]
      .filter((set) => {
        if (filter === "all") return true;
        if (filter === "not-started") return getProgress(set) === 0;
        if (filter === "learning") return getProgress(set) > 0 && getProgress(set) < 100;
        if (filter === "completed") return getProgress(set) === 100;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "title") return a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' });
        if (sortBy === "terms-desc") return b.total_terms - a.total_terms;
        if (sortBy === "terms-asc") return a.total_terms - b.total_terms;
        return (b.created_at ?? b.study_set_id).localeCompare(a.created_at ?? a.study_set_id);
      });
  }, [studySets, filter, sortBy]);

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Flashcards" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      <div className="space-y-6">
        <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 p-8 text-white shadow-xl shadow-blue-100">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-100">Flashcard Home</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Chọn Study Set để bắt đầu học</h1>
            <p className="mt-3 text-sm leading-6 text-blue-50">
              Luyện từ vựng theo từng bộ thẻ, theo dõi tiến trình và quay lại những bộ đã học gần đây.
            </p>
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-500">Continue Learning</p>
            <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-black text-slate-900">{continueLearning?.title ?? "Business Vocabulary"}</h2>
                <p className="mt-2 text-sm text-slate-500">{continueLearning?.description ?? "Tiếp tục bộ từ vựng đang học."}</p>
                <div className="mt-5 max-w-md">
                  <div className="flex justify-between text-xs font-bold text-slate-500">
                    <span>Progress</span>
                    <span>{continueLearning ? getProgress(continueLearning) : 75}%</span>
                  </div>
                  <div className="mt-2 h-3 rounded-full bg-slate-100">
                    <div className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${continueLearning ? getProgress(continueLearning) : 75}%` }} />
                  </div>
                </div>
              </div>
              <div className="rounded-3xl bg-amber-50 p-5 text-center ring-1 ring-amber-100">
                <p className="text-3xl font-black text-amber-600">{Number((continueLearning as (StudySet & { needReview?: number; need_review?: number }) | undefined)?.needReview ?? (continueLearning as (StudySet & { needReview?: number; need_review?: number }) | undefined)?.need_review ?? statValue(statistics, "needReview", "need_review", 18))}</p>
                <p className="mt-1 text-xs font-bold uppercase text-amber-500">Need Review Words</p>
              </div>
            </div>
            {continueLearning?.study_set_id && (
              <Link href={`/dashboard/student/flashcards/${continueLearning.study_set_id}`} className="mt-5 inline-flex rounded-2xl bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">
                Continue Learning
              </Link>
            )}
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-violet-500">Weekly Statistics</p>
            {statsError ? (
              <div
                role="alert"
                className="mt-4 flex flex-col items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800 sm:flex-row sm:items-center sm:justify-between"
              >
                <span>{statsError}</span>
                <button
                  type="button"
                  onClick={loadStatistics}
                  className="shrink-0 rounded-lg border border-amber-200 bg-white px-3 py-1 font-semibold text-amber-800 transition hover:bg-amber-100"
                >
                  Thử lại
                </button>
              </div>
            ) : null}
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-blue-50 p-4"><p className="text-xs font-bold text-blue-500">Words Learned</p><p className="mt-2 text-2xl font-black text-blue-700">{statValue(statistics, "wordsLearned", "words_learned")}</p></div>
              <div className="rounded-2xl bg-emerald-50 p-4"><p className="text-xs font-bold text-emerald-500">Accuracy</p><p className="mt-2 text-2xl font-black text-emerald-700">{statValue(statistics, "accuracy", "accuracy")}%</p></div>
              <div className="rounded-2xl bg-violet-50 p-4"><p className="text-xs font-bold text-violet-500">Study Time</p><p className="mt-2 text-2xl font-black text-violet-700">{statValue(statistics, "totalStudyTime", "total_study_time")}m</p></div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-black text-slate-900">Favorite Study Sets</h2>
            <div className="mt-4 space-y-3">
              {(favoriteStudySets.length ? favoriteStudySets : [{ study_set_id: "business", title: "Business English", total_terms: 0, description: "", visibility: "public" as const }, { study_set_id: "travel", title: "Travel Vocabulary", total_terms: 0, description: "", visibility: "public" as const }]).map((set) => (
                <Link key={set.study_set_id} href={`/dashboard/student/flashcards/${set.study_set_id}`} className="flex items-center justify-between rounded-2xl border border-slate-100 p-4 hover:border-blue-200 hover:bg-blue-50">
                  <span className="font-bold text-slate-800">{set.title}</span>
                  <span className="text-xs font-semibold text-slate-400">{set.total_terms} words</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-black text-slate-900">Recently Studied</h2>
            <div className="mt-4 space-y-3">
              {(recentlyStudied.length ? recentlyStudied : [{ study_set_id: "academic", title: "Academic English", total_terms: 0, description: "", visibility: "public" as const }, { study_set_id: "marketing", title: "Marketing", total_terms: 0, description: "", visibility: "public" as const }, { study_set_id: "toeic", title: "TOEIC 600", total_terms: 0, description: "", visibility: "public" as const }]).map((set) => (
                <Link key={set.study_set_id} href={`/dashboard/student/flashcards/${set.study_set_id}`} className="flex items-center justify-between rounded-2xl border border-slate-100 p-4 hover:border-blue-200 hover:bg-blue-50">
                  <span className="font-bold text-slate-800">{set.title}</span>
                  <span className="text-xs font-semibold text-slate-400">{getProgress(set)}%</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="soft-card p-4">
          <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px]">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
              <input
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Search study set..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              />
            </div>
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            >
              <option value="all">Filter: Tất cả</option>
              <option value="not-started">Chưa học</option>
              <option value="learning">Đang học</option>
              <option value="completed">Hoàn thành</option>
            </select>
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortBy)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            >
              <option value="newest">Sort: Mới nhất</option>
              <option value="title">Tên A-Z</option>
              <option value="terms-desc">Nhiều terms nhất</option>
              <option value="terms-asc">Ít terms nhất</option>
            </select>
          </div>
        </section>

        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => setRetryKey((key) => key + 1)}
              className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        ) : filteredSets.length ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredSets.map((set, index) => {
              const progress = getProgress(set);
              return (
                <Link
                  href={`/dashboard/student/flashcards/${set.study_set_id}`}
                  key={set.study_set_id}
                  className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-100/60"
                >
                  <div className="relative h-36 bg-gradient-to-br from-blue-500 to-indigo-600 p-5 text-white">
                    <div className="absolute right-4 top-4 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                      {set.total_terms} terms
                    </div>
                    <div className="absolute bottom-5 left-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold backdrop-blur">
                      {index + 1}
                    </div>
                  </div>
                  <div className="p-5">
                    <h2 className="line-clamp-1 text-lg font-bold text-slate-900 group-hover:text-blue-700">{set.title}</h2>
                    <p className="mt-2 line-clamp-2 min-h-[40px] text-sm leading-5 text-slate-500">{set.description || "Không có mô tả"}</p>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500">
                      <div>
                        <p className="font-semibold text-slate-700">Author</p>
                        <p className="mt-1 truncate">{getAuthor(set)}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-700">Last Studied</p>
                        <p className="mt-1">{formatLastStudied((set as StudySet & { last_studied?: string }).last_studied)}</p>
                      </div>
                    </div>
                    <div className="mt-5">
                      <div className="flex justify-between text-xs font-semibold text-slate-600">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${progress}%` }} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <p className="text-lg font-bold text-slate-900">Không tìm thấy Study Set</p>
            <p className="mt-2 text-sm text-slate-500">Hãy thử thay đổi search, sort hoặc filter.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}