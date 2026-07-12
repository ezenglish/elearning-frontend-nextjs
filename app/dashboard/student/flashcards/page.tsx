"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { flashcardService } from "@/services/flashcard";
import { StudySet } from "@/types/flashcard";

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

export default function StudentFlashcardsPage() {
  const [studySets, setStudySets] = useState<StudySet[]>([]);
  const [keyword, setKeyword] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("newest");
  const [filter, setFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(async () => {
      try {
        setIsLoading(true);
        const data = await flashcardService.getPublicStudySets(keyword, 1, 50);
        setStudySets(data);
      } catch (error) {
        console.error("Failed to load study sets", error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [keyword]);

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
        if (sortBy === "title") return a.title.localeCompare(b.title);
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