"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { flashcardService } from "@/services/flashcard";
import { Flashcard } from "@/types/flashcard";

type PageProps = {
  params: Promise<{ setId: string }>;
};

export default function FlashcardStudyPage({ params }: PageProps) {
  const { setId } = use(params);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [starredIds, setStarredIds] = useState<Set<string>>(new Set());
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCards() {
      try {
        setIsLoading(true);
        const data = await flashcardService.getStudyFlashcards(setId);
        setCards(data);
      } catch (error) {
        console.error("Failed to load flashcards", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadCards();
  }, [setId]);

  const currentCard = cards[currentIndex];
  const progress = useMemo(() => (cards.length ? Math.round(((currentIndex + 1) / cards.length) * 100) : 0), [cards.length, currentIndex]);

  const goToPrevious = () => {
    setCurrentIndex((index) => Math.max(0, index - 1));
    setIsFlipped(false);
  };

  const goToNext = () => {
    setCurrentIndex((index) => Math.min(cards.length - 1, index + 1));
    setIsFlipped(false);
  };

  const toggleStar = async () => {
    if (!currentCard) return;
    const next = new Set(starredIds);
    const isStarred = next.has(currentCard.term_id);

    try {
      if (isStarred) {
        await flashcardService.unstarTerm(currentCard.term_id);
        next.delete(currentCard.term_id);
      } else {
        await flashcardService.starTerm(currentCard.term_id);
        next.add(currentCard.term_id);
      }
      setStarredIds(next);
    } catch (error) {
      console.error("Failed to toggle star", error);
    }
  };

  const toggleMastered = async () => {
    if (!currentCard) return;
    const next = new Set(masteredIds);
    const isMastered = next.has(currentCard.term_id);

    try {
      if (isMastered) {
        await flashcardService.unmarkAsMastered(currentCard.term_id);
        next.delete(currentCard.term_id);
      } else {
        await flashcardService.markAsMastered(currentCard.term_id);
        next.add(currentCard.term_id);
      }
      setMasteredIds(next);
    } catch (error) {
      console.error("Failed to toggle mastered", error);
    }
  };

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Flashcard Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : !currentCard ? (
        <div className="soft-card p-10 text-center">
          <h1 className="text-xl font-bold text-slate-900">Chưa có flashcard để học</h1>
          <Link href={`/dashboard/student/flashcards/${setId}`} className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            Quay lại Study Set
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                ← Study Set Detail
              </Link>
              <h1 className="mt-2 text-2xl font-bold text-slate-900">Flashcard Mode</h1>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200">
              Card {currentIndex + 1} / {cards.length}
            </div>
          </div>

          <div className="h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all" style={{ width: `${progress}%` }} />
          </div>

          <button
            type="button"
            onClick={() => setIsFlipped((value) => !value)}
            className="group mx-auto block h-[420px] w-full max-w-3xl [perspective:1200px]"
            aria-label="Flip flashcard"
          >
            <div className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${isFlipped ? "[transform:rotateY(180deg)]" : ""}`}>
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] border border-slate-200 bg-white p-8 text-center shadow-2xl shadow-slate-200 [backface-visibility:hidden]">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-500">Mặt trước</p>
                <h2 className="mt-8 text-5xl font-black text-slate-900">{currentCard.term}</h2>
                <p className="mt-8 text-sm font-medium text-slate-400">Click để lật thẻ</p>
              </div>

              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] border border-blue-100 bg-gradient-to-br from-white to-blue-50 p-8 text-center shadow-2xl shadow-blue-100 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-blue-500">Mặt sau</p>
                <h2 className="mt-5 text-4xl font-black text-slate-900">{currentCard.term}</h2>
                {currentCard.pronunciation && <p className="mt-3 text-xl font-semibold text-blue-600">{currentCard.pronunciation}</p>}
                {currentCard.part_of_speech && <p className="mt-2 text-sm font-bold uppercase text-slate-400">{currentCard.part_of_speech}</p>}
                <p className="mt-5 text-3xl font-bold text-slate-800">{currentCard.definition}</p>
                {currentCard.example && (
                  <div className="mt-8 rounded-2xl bg-white/80 p-4 text-left">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Example</p>
                    <p className="mt-2 text-sm italic text-slate-600">{currentCard.example}</p>
                  </div>
                )}
              </div>
            </div>
          </button>

          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={goToPrevious} disabled={currentIndex === 0} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 disabled:cursor-not-allowed disabled:opacity-40">
              Previous
            </button>
            <button onClick={() => setIsFlipped((value) => !value)} className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-slate-800">
              Flip
            </button>
            <button onClick={goToNext} disabled={currentIndex === cards.length - 1} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-300 disabled:cursor-not-allowed disabled:opacity-40">
              Next
            </button>
            <button onClick={toggleStar} className={`rounded-2xl px-5 py-3 text-sm font-bold shadow-sm transition ${starredIds.has(currentCard.term_id) ? "bg-amber-400 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-amber-300"}`}>
              ★ Star
            </button>
            <button onClick={toggleMastered} className={`rounded-2xl px-5 py-3 text-sm font-bold shadow-sm transition ${masteredIds.has(currentCard.term_id) ? "bg-emerald-500 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300"}`}>
              Mark as Mastered
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}