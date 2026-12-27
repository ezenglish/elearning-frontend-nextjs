"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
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
            getApiErrorMessage(error, "Không thể tải danh sách bộ thẻ. Vui lòng thử lại.")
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
  const needReview = Number(
    (continueLearning as (StudySet & { needReview?: number }) | undefined)?.needReview ??
      (continueLearning as (StudySet & { need_review?: number }) | undefined)?.need_review ??
      statValue(statistics, "needReview", "need_review"),
  );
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
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Flashcards"
      subtitle="Luyện từ vựng theo từng bộ thẻ."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <div className="space-y-6">
        <section className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="soft-card p-5 sm:p-6">
            <h2 className="text-sm text-slate-600">Đang học</h2>
            {continueLearning ? (
              <>
                <p className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">{continueLearning.title}</p>
                {continueLearning.description ? (
                  <p className="mt-1 text-slate-600">{continueLearning.description}</p>
                ) : null}
                <div className="mt-5 flex items-center gap-3">
                  <Progress
                    value={getProgress(continueLearning)}
                    aria-label={`Tiến độ ${continueLearning.title}`}
                    className="max-w-md"
                  />
                  <span className="text-sm font-semibold tabular-nums text-slate-900">
                    {getProgress(continueLearning)}%
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <Link
                    href={`/dashboard/student/flashcards/${continueLearning.study_set_id}`}
                    className="ui-btn ui-btn-primary ui-btn-lg"
                  >
                    Học tiếp
                  </Link>
                  {needReview > 0 ? (
                    <p className="text-sm font-semibold text-amber-800">{needReview} từ cần ôn lại</p>
                  ) : null}
                </div>
              </>
            ) : (
              <p className="mt-2 text-slate-600">Chọn một bộ thẻ bên dưới để bắt đầu.</p>
            )}
          </div>

          <div className="soft-card p-5 sm:p-6">
            <h2 className="font-bold text-slate-900">Thống kê tuần này</h2>
            {statsError ? (
              <div className="mt-4">
                <ErrorState message={statsError} onRetry={loadStatistics} />
              </div>
            ) : (
              <dl className="mt-4 divide-y divide-border">
                {[
                  ["Từ đã học", statValue(statistics, "wordsLearned", "words_learned")],
                  ["Tỉ lệ đúng", `${statValue(statistics, "accuracy", "accuracy")}%`],
                  ["Thời gian học", `${statValue(statistics, "totalStudyTime", "total_study_time")} phút`],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-slate-600">{label}</dt>
                    <dd className="text-xl font-bold tabular-nums text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </section>

        <section className="grid gap-5 lg:grid-cols-2">
          {[
            { title: "Bộ thẻ yêu thích", sets: favoriteStudySets, note: (set: StudySet) => `${set.total_terms} từ` },
            { title: "Học gần đây", sets: recentlyStudied, note: (set: StudySet) => `${getProgress(set)}%` },
          ].map(({ title, sets, note }) => (
            <div key={title} className="soft-card p-5 sm:p-6">
              <h2 className="font-bold text-slate-900">{title}</h2>
              {sets.length ? (
                <ul className="mt-2 divide-y divide-border">
                  {sets.map((set) => (
                    <li key={set.study_set_id}>
                      <Link
                        href={`/dashboard/student/flashcards/${set.study_set_id}`}
                        className="flex min-h-12 items-center justify-between gap-4 py-2 font-semibold text-slate-900 hover:text-primary-hover"
                      >
                        <span className="min-w-0 break-words">{set.title}</span>
                        <span className="shrink-0 text-sm font-normal text-slate-600">{note(set)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-slate-600">Chưa có bộ thẻ nào.</p>
              )}
            </div>
          ))}
        </section>

        <section aria-label="Tất cả bộ thẻ" className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">Tất cả bộ thẻ</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_180px_200px]">
            <div className="relative sm:col-span-2 lg:col-span-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Tìm bộ thẻ"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Tìm bộ thẻ"
                className="pl-11"
              />
            </div>
            <Select aria-label="Lọc theo tiến độ" value={filter} onValueChange={setFilter}>
              <option value="all">Mọi tiến độ</option>
              <option value="not-started">Chưa học</option>
              <option value="learning">Đang học</option>
              <option value="completed">Hoàn thành</option>
            </Select>
            <Select
              aria-label="Sắp xếp bộ thẻ"
              value={sortBy}
              onValueChange={(value: string) => setSortBy(value as SortBy)}
            >
              <option value="newest">Mới nhất</option>
              <option value="title">Tên A-Z</option>
              <option value="terms-desc">Nhiều từ nhất</option>
              <option value="terms-asc">Ít từ nhất</option>
            </Select>
          </div>

          {isLoading ? (
            <div role="status" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <span className="sr-only">Đang tải bộ thẻ...</span>
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : loadError ? (
            <ErrorState message={loadError} onRetry={() => setRetryKey((key) => key + 1)} />
          ) : filteredSets.length ? (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredSets.map((set) => {
                const progress = getProgress(set);
                return (
                  <li key={set.study_set_id}>
                    <Link
                      href={`/dashboard/student/flashcards/${set.study_set_id}`}
                      className="soft-card group flex h-full flex-col p-5 transition-colors hover:border-primary"
                    >
                      <h3 className="line-clamp-2 font-bold text-slate-900 group-hover:text-primary-hover">
                        {set.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                        {set.description || "Không có mô tả"}
                      </p>
                      <p className="mt-3 text-sm text-slate-600">
                        {set.total_terms} từ, tạo bởi {getAuthor(set)}
                      </p>
                      <div className="mt-auto pt-4">
                        <div className="mb-1.5 flex justify-between text-sm text-slate-600">
                          <span>{formatLastStudied((set as StudySet & { last_studied?: string }).last_studied)}</span>
                          <span className="font-semibold tabular-nums text-slate-900">{progress}%</span>
                        </div>
                        <Progress value={progress} aria-label={`Tiến độ ${set.title}`} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="soft-card px-6 py-14 text-center">
              <p className="font-bold text-slate-900">Không tìm thấy bộ thẻ</p>
              <p className="mt-1 text-slate-600">Hãy thử từ khóa khác hoặc bỏ bộ lọc tiến độ.</p>
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
