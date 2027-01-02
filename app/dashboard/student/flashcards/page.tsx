"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronRight, NotebookText, Plus, Search } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import NotebookNameDialog from "@/components/flashcards/NotebookNameDialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { TONES } from "@/constants/tones";
import { getApiErrorMessage } from "@/lib/api-error";
import { flashcardService } from "@/services/flashcard";
import { vocabularyService, type WordNotebook } from "@/services/vocabulary.service";
import { StudySet, StudyStatistics } from "@/types/flashcard";

type SortBy = "newest" | "title" | "terms-desc" | "terms-asc";

function formatLastStudied(date?: string) {
  if (!date) return "Chưa học";
  return new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(date));
}

function getProgress(set: { total_terms: number; progress?: number; mastered_terms?: number }) {
  if (typeof set.progress === "number") return Math.min(100, Math.max(0, set.progress));
  return set.total_terms ? Math.round(((set.mastered_terms ?? 0) / set.total_terms) * 100) : 0;
}

function getAuthor(set: StudySet) {
  return (set as StudySet & { author?: string; teacher_name?: string; created_by?: string }).author
    ?? (set as StudySet & { teacher_name?: string }).teacher_name
    ?? (set as StudySet & { created_by?: string }).created_by
    ?? "Elearning";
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
  const [notebooks, setNotebooks] = useState<WordNotebook[]>([]);
  const [addingNotebook, setAddingNotebook] = useState(false);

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
    vocabularyService
      .getNotebooks()
      .then(setNotebooks)
      .catch((error) => console.error("Failed to load the word notebooks", error));
  }, []);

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

  const recentlyStudied = statistics?.recentlyStudied ?? [];
  const continueLearning = recentlyStudied[0];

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
        <section className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_368px]">
          <div className="rounded-[20px] bg-blue-950 p-5 text-white sm:px-8 sm:py-7">
            <h2 className="text-blue-100">Đang học</h2>
            {continueLearning ? (
              <>
                <p className="text-[1.5rem] font-bold leading-8">{continueLearning.title}</p>
                {continueLearning.description ? (
                  <p className="text-blue-100">{continueLearning.description}</p>
                ) : null}
                <div className="mt-5 flex items-center gap-3">
                  <Progress
                    data-tone={TONES.words}
                    value={getProgress(continueLearning)}
                    aria-label={`Tiến độ ${continueLearning.title}`}
                    className="bg-white/20"
                  />
                  <span className="font-semibold tabular-nums">
                    {getProgress(continueLearning)}%
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                  <Link
                    href={`/dashboard/student/flashcards/${continueLearning.study_set_id}`}
                    className="ui-btn ui-btn-primary w-full sm:w-auto"
                  >
                    Học tiếp
                  </Link>
                </div>
              </>
            ) : (
              <p className="mt-2 text-lg">Chọn một bộ thẻ bên dưới để bắt đầu.</p>
            )}
          </div>

          <div className="soft-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Thống kê học tập</h2>
            {statsError ? (
              <div className="mt-4">
                <ErrorState message={statsError} onRetry={loadStatistics} />
              </div>
            ) : (
              <dl className="mt-4 divide-y divide-border">
                {[
                  ["Từ đã học", statistics?.totalStudiedTerms ?? "–"],
                  ["Từ đã thuộc", statistics?.totalMastered ?? "–"],
                  ["Tỉ lệ đúng", statistics ? `${statistics.overallAccuracy}%` : "–"],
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

        <section className="soft-card p-5 sm:p-6" data-tone={TONES.words}>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-slate-900">Sổ từ vựng của tôi</h2>
            <button type="button" className="ui-btn ui-btn-outline shrink-0" onClick={() => setAddingNotebook(true)}>
              <Plus className="h-5 w-5" aria-hidden="true" />
              Tạo sổ
            </button>
          </div>
          {notebooks.length ? (
            <ul className="mt-3 grid max-h-96 gap-3 overflow-y-auto sm:grid-cols-2 xl:grid-cols-3">
              {notebooks.map((notebook) => (
                <li key={notebook.study_set_id}>
                  <Link
                    href={`/dashboard/student/flashcards/${notebook.study_set_id}`}
                    className="group flex h-full items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:border-primary"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tone-soft text-tone">
                      <NotebookText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block break-words font-bold text-slate-900 group-hover:text-primary-hover">
                        {notebook.title}
                      </span>
                      <span className="block text-sm text-slate-600">{notebook.total_terms ?? 0} từ</span>
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-slate-600">
              Khi luyện tập hoặc xem lại bài, bấm vào một từ tiếng Anh, chọn “Dịch” rồi “Lưu vào Sổ từ vựng”. Mỗi đề có
              thể có một sổ riêng, hoặc bạn tự đặt tên.
            </p>
          )}
        </section>
        {addingNotebook && (
          <NotebookNameDialog
            title="Tạo sổ từ vựng"
            submitLabel="Tạo sổ"
            onClose={() => setAddingNotebook(false)}
            onSubmit={async (name) => {
              const added = await vocabularyService.createNotebook(name);
              setNotebooks((now) => [added, ...now]);
            }}
          />
        )}

        {recentlyStudied.length ? (
          <section className="soft-card p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Học gần đây</h2>
            <ul className="mt-2 divide-y divide-border">
              {recentlyStudied.map((set) => (
                <li key={set.study_set_id}>
                  <Link
                    href={`/dashboard/student/flashcards/${set.study_set_id}`}
                    className="flex min-h-12 items-center justify-between gap-4 py-2 font-semibold text-slate-900 hover:text-primary-hover"
                  >
                    <span className="min-w-0 break-words">{set.title}</span>
                    <span className="shrink-0 text-sm font-normal text-slate-600">
                      {formatLastStudied(set.last_studied_at)}, {getProgress(set)}%
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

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
                  <li key={set.study_set_id} data-tone={TONES.words}>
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
                      <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-slate-600">
                        <span className="ui-badge bg-tone-soft text-tone">{set.total_terms} từ</span>
                        Tạo bởi {getAuthor(set)}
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
