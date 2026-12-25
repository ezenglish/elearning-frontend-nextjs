"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { flashcardService } from "@/services/flashcard";
import { Flashcard, StudySet } from "@/types/flashcard";

type PageProps = {
  params: Promise<{ setId: string }>;
};

const modes = [
  { title: "Flashcards", description: "Lật thẻ để ghi nhớ thuật ngữ.", icon: "🎴", href: "study" },
  { title: "Learn", description: "Học theo lộ trình thích ứng.", icon: "🧠", href: "learn" },
  { title: "Write", description: "Gõ lại đáp án để luyện nhớ.", icon: "✍️", href: "write" },
  { title: "Match", description: "Ghép thuật ngữ với định nghĩa.", icon: "⚡", href: "match" },
  { title: "Test", description: "Kiểm tra kiến thức đã học.", icon: "✅", href: "test" },
];

function getMeta(set?: StudySet) {
  const extended = set as (StudySet & { author?: string; teacher_name?: string; created_by?: string; last_studied?: string; progress?: number; mastered_terms?: number }) | undefined;
  const progress = typeof extended?.progress === "number"
    ? extended.progress
    : set?.total_terms
      ? Math.round(((extended?.mastered_terms ?? 0) / set.total_terms) * 100)
      : 0;

  return {
    author: extended?.author ?? extended?.teacher_name ?? extended?.created_by ?? "Elearning",
    lastStudied: extended?.last_studied
      ? new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(extended.last_studied))
      : "Chưa học",
    progress,
  };
}

export default function StudySetDetailPage({ params }: PageProps) {
  const { setId } = use(params);
  const [studySet, setStudySet] = useState<StudySet>();
  const [terms, setTerms] = useState<Flashcard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const loadDetail = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError("");
      const [set, flashcards] = await Promise.all([
        flashcardService.getPublicStudySetDetails(setId),
        flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId)),
      ]);
      setStudySet(set);
      setTerms(flashcards);
    } catch (error) {
      console.error("Failed to load study set detail", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải thông tin study set. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [setId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const meta = useMemo(() => getMeta(studySet), [studySet]);

  const playPronunciation = (term: Flashcard) => {
    if (term.audio_url) {
      new Audio(term.audio_url).play();
      return;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(term.term);
      // Set to British English (Cambridge-like)
      utterance.lang = "en-GB";
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Study Set Detail" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : loadError ? (
        <div className="soft-card p-10 text-center">
          <p role="alert" className="text-lg font-semibold text-red-600">{loadError}</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={loadDetail}
              className="inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Thử lại
            </button>
            <Link href="/dashboard/student/flashcards" className="inline-flex rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Quay lại Flashcards
            </Link>
          </div>
        </div>
      ) : !studySet ? (
        <div className="soft-card p-10 text-center">
          <h1 className="text-xl font-bold text-slate-900">Không tìm thấy Study Set</h1>
          <Link href="/dashboard/student/flashcards" className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Quay lại Flashcards
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl">
                <Link href="/dashboard/student/flashcards" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                  ← Flashcard Home
                </Link>
                <h1 className="mt-4 text-3xl font-bold text-slate-900">{studySet.title}</h1>
                <p className="mt-3 text-sm leading-6 text-slate-500">{studySet.description || "Không có mô tả"}</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-400">Number of Terms</p>
                    <p className="mt-1 text-lg font-bold text-slate-900">{studySet.total_terms || terms.length}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-400">Author</p>
                    <p className="mt-1 truncate text-lg font-bold text-slate-900">{meta.author}</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-400">Progress</p>
                    <p className="mt-1 text-lg font-bold text-slate-900">{meta.progress}%</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase text-slate-400">Last Studied</p>
                    <p className="mt-1 text-lg font-bold text-slate-900">{meta.lastStudied}</p>
                  </div>
                </div>
                <div className="mt-5 h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${meta.progress}%` }} />
                </div>
              </div>
              <Link
                href={`/dashboard/student/flashcards/${setId}/study`}
                className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
              >
                Start Learning
              </Link>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-slate-900">Chế độ học</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {modes.map((mode) => {
                const href = `/dashboard/student/flashcards/${setId}/${mode.href}`;
                return (
                  <Link
                    href={href}
                    key={mode.title}
                    className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-2xl">{mode.icon}</div>
                    <h3 className="mt-4 font-bold text-slate-900">{mode.title}</h3>
                    <p className="mt-2 text-sm leading-5 text-slate-500">{mode.description}</p>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="soft-card p-6">
            <h2 className="text-lg font-bold text-slate-900">Danh sách Vocab</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {terms.map((term, index) => (
                <div key={term.term_id} className="grid gap-4 py-4 md:grid-cols-[56px_240px_1fr]">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                    {index + 1}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">{term.term}</p>
                      <button
                        type="button"
                        onClick={() => playPronunciation(term)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm transition hover:bg-blue-50"
                        aria-label={`Nghe phát âm ${term.term}`}
                        title="Nghe phát âm"
                      >
                        🔊
                      </button>
                    </div>
                    <div className="mt-1 flex flex-wrap gap-2 text-xs">
                      {term.pronunciation && (
                        <span className="rounded-full bg-slate-100 px-2 py-1 font-medium text-slate-600">
                          /{term.pronunciation.replace(/^\/|\/$/g, "")}/
                        </span>
                      )}
                      {term.part_of_speech && (
                        <span className="rounded-full bg-indigo-50 px-2 py-1 font-semibold text-indigo-600">
                          {term.part_of_speech}
                        </span>
                      )}
                    </div>
                  </div>
                  <p className="text-sm leading-6 text-slate-500">{term.definition}</p>
                </div>
              ))}
              {!terms.length && <p className="py-6 text-sm text-slate-500">Study Set này chưa có flashcard.</p>}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}