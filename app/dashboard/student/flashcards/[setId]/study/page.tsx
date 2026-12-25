"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";
import { Flashcard, StudySet } from "@/types/flashcard";

type PageProps = {
  params: Promise<{ setId: string }>;
};

function shuffleCards(cards: Flashcard[]) {
  return [...cards].sort(() => Math.random() - 0.5);
}

export default function FlashcardStudyPage({ params }: PageProps) {
  const { setId } = use(params);
  const cardStartedAtRef = useRef(Date.now());
  const [studySet, setStudySet] = useState<StudySet | null>(null);
  const [originalCards, setOriginalCards] = useState<Flashcard[]>([]);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [starredIds, setStarredIds] = useState<Set<string>>(new Set());
  const [masteredIds, setMasteredIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [hideDefinition, setHideDefinition] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    async function loadStudyMode() {
      try {
        setIsLoading(true);
        setLoadError("");
        const [cardsData, studySetData] = await Promise.all([
          flashcardService.getStudyFlashcards(setId),
          flashcardService.getPublicStudySetDetails(setId).catch(() => flashcardService.getStudySetDetails(setId)),
        ]);

        setOriginalCards(cardsData);
        setCards(cardsData);
        setStudySet(studySetData);
      } catch (error) {
        console.error("Failed to load flashcard study mode", error);
        setLoadError(
          getApiErrorMessage(error, "Không thể tải study set. Vui lòng thử lại.")
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadStudyMode();
  }, [setId, retryKey]);

  const currentCard = cards[currentIndex];
  const progress = useMemo(() => (cards.length ? Math.round(((currentIndex + 1) / cards.length) * 100) : 0), [cards.length, currentIndex]);
  const accuracy = useMemo(() => (cards.length ? Math.round((masteredIds.size / cards.length) * 100) : 0), [cards.length, masteredIds.size]);

  const playAudio = useCallback((card?: Flashcard) => {
    if (!card) return;

    if (card.audio_url) {
      const audio = new Audio(card.audio_url);
      audio.play().catch((error) => console.error("Failed to play audio", error));
      return;
    }

    if ("speechSynthesis" in window && card.term) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(card.term);
      utterance.lang = "en-GB";
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((index) => Math.max(0, index - 1));
    setIsFlipped(false);
    setIsFinished(false);
  }, []);

  const goToNext = useCallback(() => {
    setIsFlipped(false);
    cardStartedAtRef.current = Date.now();

    setCurrentIndex((index) => {
      if (index >= cards.length - 1) {
        setIsFinished(true);
        return index;
      }

      return index + 1;
    });
  }, [cards.length]);

  const flipCard = useCallback(() => {
    setIsFlipped((value) => !value);
  }, []);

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
      notify.success(
        isStarred ? "Đã bỏ đánh dấu từ yêu thích." : "Đã đánh dấu từ yêu thích."
      );
    } catch (error) {
      console.error("Failed to toggle star", error);
      notify.error(
        getApiErrorMessage(error, "Không thể cập nhật trạng thái yêu thích. Vui lòng thử lại.")
      );
    }
  };

  const submitReview = async (confidence: number) => {
    if (!currentCard) return;
    const responseTime = Date.now() - cardStartedAtRef.current;

    try {
      await flashcardService.submitFlashcardReview({
        termId: currentCard.term_id,
        confidence,
        responseTime,
      });

      if (confidence >= 4) {
        setMasteredIds((prev) => new Set(prev).add(currentCard.term_id));
      } else {
        setMasteredIds((prev) => {
          const next = new Set(prev);
          next.delete(currentCard.term_id);
          return next;
        });
      }

      goToNext();
    } catch (error) {
      console.error("Failed to submit flashcard review", error);
      notify.error(
        getApiErrorMessage(error, "Không thể lưu kết quả ôn tập. Vui lòng thử lại.")
      );
      goToNext();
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
        // Also submit a review with high confidence
        await flashcardService.submitFlashcardReview({
          termId: currentCard.term_id,
          confidence: 5,
          responseTime: Date.now() - cardStartedAtRef.current
        });
      }
      setMasteredIds(next);
      notify.success(
        isMastered ? "Đã bỏ đánh dấu từ đã thuộc." : "Đã đánh dấu từ đã thuộc."
      );
    } catch (error) {
      console.error("Failed to toggle mastered", error);
      notify.error(
        getApiErrorMessage(error, "Không thể cập nhật trạng thái đã thuộc. Vui lòng thử lại.")
      );
    }
  };

  const handleShuffleChange = () => {
    const nextShuffle = !isShuffle;
    setIsShuffle(nextShuffle);
    setCards(nextShuffle ? shuffleCards(cards) : originalCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsFinished(false);
  };

  const restart = () => {
    setCards(isShuffle ? shuffleCards(originalCards) : originalCards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsFinished(false);
  };

  useEffect(() => {
    if (!isAutoPlay || isFinished || !currentCard) return;

    const timeout = window.setTimeout(() => playAudio(currentCard), 250);
    return () => window.clearTimeout(timeout);
  }, [currentCard, isAutoPlay, isFinished, playAudio]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if (isTyping) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrevious();
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
      }

      if (event.code === "Space") {
        event.preventDefault();
        flipCard();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flipCard, goToNext, goToPrevious]);

  const studySetTitle = studySet?.title || "Study Set";
  const studySetDescription = studySet?.description?.trim();
  const totalTerms = studySet?.total_terms || cards.length;

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Flashcard Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      <div className="min-h-[calc(100vh-8rem)] rounded-[2rem] bg-[#f6f7fb] px-4 py-6 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="mx-auto flex max-w-2xl flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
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
        ) : !currentCard ? (
          <div className="mx-auto max-w-2xl rounded-[2rem] bg-white p-10 text-center shadow-[0_12px_30px_rgba(15,23,42,0.10)]">
            <h1 className="text-xl font-bold text-slate-900">Chưa có flashcard để học</h1>
            <Link href={`/dashboard/student/flashcards/${setId}`} className="mt-4 inline-flex rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
              Quay lại Study Set
            </Link>
          </div>
        ) : isFinished ? (
          <div className="mx-auto max-w-3xl rounded-[2rem] bg-white p-8 text-center shadow-[0_12px_30px_rgba(15,23,42,0.12)] sm:p-12">
            <div className="text-6xl">🎉</div>
            <h1 className="mt-5 text-3xl font-black text-slate-900">Congratulations!</h1>
            <p className="mt-3 text-slate-500">You finished</p>
            <h2 className="mt-2 text-2xl font-bold text-blue-600">{studySetTitle}</h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-500">Completed</p>
                <p className="mt-2 text-3xl font-black text-slate-900">
                  {cards.length}/{cards.length}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-500">Accuracy</p>
                <p className="mt-2 text-3xl font-black text-emerald-600">{accuracy}%</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button onClick={restart} className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
                Restart
              </button>
              <Link href={`/dashboard/student/flashcards/${setId}/learn`} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300">
                Learn Mode
              </Link>
              <Link href={`/dashboard/student/flashcards/${setId}/test`} className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:border-blue-300">
                Test
              </Link>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl space-y-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">
                  ← Study Set Detail
                </Link>
                <h1 className="mt-3 text-2xl font-black text-slate-900 sm:text-3xl">{studySetTitle}</h1>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  {totalTerms} Terms{studySetDescription ? ` • ${studySetDescription}` : ""}
                </p>
                <p className="mt-3 text-sm font-bold uppercase tracking-[0.18em] text-blue-500">Flashcard Mode</p>
              </div>

              <div className="grid gap-2 rounded-2xl bg-white p-4 text-sm font-semibold text-slate-600 shadow-sm ring-1 ring-slate-200 sm:grid-cols-3 lg:min-w-[360px]">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={isShuffle} onChange={handleShuffleChange} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                  Shuffle
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={isAutoPlay} onChange={() => setIsAutoPlay((value) => !value)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                  Auto Play
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={hideDefinition} onChange={() => setHideDefinition((value) => !value)} className="h-4 w-4 rounded border-slate-300 text-blue-600" />
                  Hide Definition
                </label>
              </div>
            </div>

            <div className="mx-auto max-w-3xl space-y-3">
              <div className="flex items-center justify-between text-sm font-bold text-slate-600">
                <span>
                  Card {currentIndex + 1} of {cards.length}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-200">
                <div className="h-3 rounded-full bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500 transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="mx-auto flex max-w-3xl justify-end gap-2">
              <button
                type="button"
                onClick={toggleStar}
                className={`rounded-full px-4 py-2 text-sm font-black shadow-sm transition ${
                  starredIds.has(currentCard.term_id) ? "bg-amber-400 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:text-amber-500"
                }`}
                aria-label="Star current card"
              >
                ★
              </button>
              <button
                type="button"
                onClick={() => playAudio(currentCard)}
                className="rounded-full bg-white px-4 py-2 text-sm font-black text-blue-600 shadow-sm ring-1 ring-slate-200 transition hover:bg-blue-50"
                aria-label="Play pronunciation"
              >
                🔊
              </button>
            </div>

            <button
              type="button"
              onClick={flipCard}
              className="group mx-auto block h-[300px] w-full max-w-3xl cursor-pointer [perspective:1200px] sm:h-[330px]"
              aria-label="Flip flashcard"
            >
              <div className={`relative h-full w-full transition-transform duration-[380ms] [transform-style:preserve-3d] group-hover:scale-[1.01] ${isFlipped ? "[transform:rotateY(180deg)]" : ""}`}>
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[2rem] border border-slate-100 bg-white p-6 text-center shadow-[0_12px_30px_rgba(15,23,42,0.12)] [backface-visibility:hidden] sm:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-500">Mặt trước</p>
                  <div className="mt-7 flex items-center gap-3">
                    <h2 className="text-4xl font-black text-slate-900 sm:text-5xl">{currentCard.term}</h2>
                    <span className="text-2xl" aria-hidden="true">
                      🔊
                    </span>
                  </div>
                  {currentCard.pronunciation && <p className="mt-4 text-xl font-semibold text-blue-600">{currentCard.pronunciation}</p>}
                  {currentCard.part_of_speech && <p className="mt-3 rounded-full bg-slate-100 px-3 py-1 text-sm font-black uppercase text-slate-500">{currentCard.part_of_speech}</p>}
                  <p className="mt-7 text-sm font-medium text-slate-400">Click hoặc Space để lật thẻ</p>
                </div>

                <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto rounded-[2rem] border border-blue-100 bg-white p-6 text-center shadow-[0_12px_30px_rgba(15,23,42,0.12)] [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-8">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-500">Mặt sau</p>
                  <h2 className="mt-4 text-3xl font-black text-slate-900 sm:text-4xl">{currentCard.term}</h2>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    {currentCard.part_of_speech && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black uppercase text-slate-500">{currentCard.part_of_speech}</span>}
                    {currentCard.pronunciation && <span className="text-base font-semibold text-blue-600">{currentCard.pronunciation}</span>}
                  </div>
                  <p className="mt-5 text-2xl font-bold text-slate-800 sm:text-3xl">{hideDefinition ? "••••••" : currentCard.definition}</p>
                  {currentCard.example && (
                    <div className="mt-6 w-full rounded-2xl bg-slate-50 p-4 text-left">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Example</p>
                      <p className="mt-2 text-sm italic text-slate-700">{currentCard.example}</p>
                      {currentCard.example_translation && <p className="mt-2 text-sm font-medium text-slate-500">&ldquo;{currentCard.example_translation}&rdquo;</p>}
                    </div>
                  )}
                </div>
              </div>
            </button>

            <div className="mx-auto flex max-w-3xl flex-col gap-6 sm:gap-8">
              {isFlipped && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <button onClick={() => submitReview(1)} className="group relative overflow-hidden rounded-2xl bg-white p-4 text-center ring-1 ring-rose-100 transition hover:bg-rose-50 hover:ring-rose-200">
                    <span className="block text-xs font-black uppercase tracking-wider text-rose-500">Again</span>
                    <span className="mt-1 block text-[10px] text-rose-400">Not remembered</span>
                  </button>
                  <button onClick={() => submitReview(2)} className="group relative overflow-hidden rounded-2xl bg-white p-4 text-center ring-1 ring-orange-100 transition hover:bg-orange-50 hover:ring-orange-200">
                    <span className="block text-xs font-black uppercase tracking-wider text-orange-500">Hard</span>
                    <span className="mt-1 block text-[10px] text-orange-400">Recalled with effort</span>
                  </button>
                  <button onClick={() => submitReview(3)} className="group relative overflow-hidden rounded-2xl bg-white p-4 text-center ring-1 ring-blue-100 transition hover:bg-blue-50 hover:ring-blue-200">
                    <span className="block text-xs font-black uppercase tracking-wider text-blue-500">Good</span>
                    <span className="mt-1 block text-[10px] text-blue-400">Recalled correctly</span>
                  </button>
                  <button onClick={() => submitReview(5)} className="group relative overflow-hidden rounded-2xl bg-white p-4 text-center ring-1 ring-emerald-100 transition hover:bg-emerald-50 hover:ring-emerald-200">
                    <span className="block text-xs font-black uppercase tracking-wider text-emerald-500">Easy</span>
                    <span className="mt-1 block text-[10px] text-emerald-400">Instantly recalled</span>
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-3">
                  <button onClick={goToPrevious} disabled={currentIndex === 0} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base font-black text-slate-700 shadow-sm transition hover:border-blue-300 disabled:cursor-not-allowed disabled:opacity-40 sm:px-6">
                    <span className="hidden sm:inline">← Previous</span>
                    <span className="sm:hidden">◀</span>
                  </button>
                  <button onClick={flipCard} className="rounded-2xl bg-slate-900 px-4 py-3 text-base font-black text-white shadow-sm transition hover:bg-slate-800 sm:px-8">
                    {isFlipped ? "Show Term" : "Flip"}
                  </button>
                  {!isFlipped && (
                    <button onClick={goToNext} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-base font-black text-slate-700 shadow-sm transition hover:border-blue-300 sm:px-6">
                      <span className="hidden sm:inline">Skip →</span>
                      <span className="sm:hidden">▶</span>
                    </button>
                  )}
                </div>

                <button
                  onClick={toggleMastered}
                  className={`rounded-2xl px-5 py-3 text-sm font-bold shadow-sm transition ${
                    masteredIds.has(currentCard.term_id) ? "bg-emerald-500 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                  }`}
                >
                  {masteredIds.has(currentCard.term_id) ? "✓ Mastered" : "Mark as Mastered"}
                </button>
              </div>
            </div>

            <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-2 text-xs font-semibold text-slate-500">
              <span className="rounded-full bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">← Previous</span>
              <span className="rounded-full bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">→ Next</span>
              <span className="rounded-full bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">Space Flip</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}