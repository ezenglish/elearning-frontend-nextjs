"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Star, Volume2 } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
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
        const [cardsData, studySetData, termProgress] = await Promise.all([
          flashcardService.getStudyFlashcards(setId),
          flashcardService.getPublicStudySetDetails(setId).catch(() => flashcardService.getStudySetDetails(setId)),
          flashcardService.getTermProgress(setId),
        ]);

        setOriginalCards(cardsData);
        setCards(cardsData);
        setStudySet(studySetData);
        setStarredIds(new Set(termProgress.filter((t) => t.term_progress[0]?.starred).map((t) => t.term_id)));
        setMasteredIds(new Set(termProgress.filter((t) => t.term_progress[0]?.mastered).map((t) => t.term_id)));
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

  const studySetTitle = studySet?.title || "Bộ thẻ";
  const studySetDescription = studySet?.description?.trim();
  const totalTerms = studySet?.total_terms || cards.length;

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Học bằng flashcard" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      <div>
        {isLoading ? (
          <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Đang tải...</span>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
        ) : loadError ? (
          <ErrorState message={loadError} onRetry={() => setRetryKey((key) => key + 1)} />
        ) : !currentCard ? (
          <div className="mx-auto max-w-2xl rounded-2xl bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Chưa có flashcard để học</h2>
            <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-primary ui-btn-lg mt-4">
              Quay lại Study Set
            </Link>
          </div>
        ) : isFinished ? (
          <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 text-center shadow-sm sm:p-12">
            <h2 className="mt-5 text-3xl font-bold text-slate-900">Hoàn thành bộ thẻ</h2>
            <h2 className="mt-2 text-2xl font-bold text-blue-700">{studySetTitle}</h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-500">Số thẻ đã học</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {cards.length}/{cards.length}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-500">Tỉ lệ nhớ</p>
                <p className="mt-2 text-3xl font-bold text-emerald-700">{accuracy}%</p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button onClick={restart} className="ui-btn ui-btn-outline ui-btn-lg">
                Học lại từ đầu
              </button>
              <Link href={`/dashboard/student/flashcards/${setId}/learn`} className="ui-btn ui-btn-outline ui-btn-lg">
                Học theo câu hỏi
              </Link>
              <Link href={`/dashboard/student/flashcards/${setId}/test`} className="ui-btn ui-btn-outline ui-btn-lg">
                Kiểm tra
              </Link>
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl space-y-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <Link href={`/dashboard/student/flashcards/${setId}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Về bộ thẻ
                </Link>
                <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{studySetTitle}</h2>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  {totalTerms} từ{studySetDescription ? `. ${studySetDescription}` : ""}
                </p>
              </div>

              <div className="grid gap-2 soft-card p-4 text-sm font-semibold text-slate-600  sm:grid-cols-3 lg:min-w-[360px]">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={isShuffle} onChange={handleShuffleChange} className="h-4 w-4 rounded border-slate-300 text-blue-700" />
                  Xáo trộn
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={isAutoPlay} onChange={() => setIsAutoPlay((value) => !value)} className="h-4 w-4 rounded border-slate-300 text-blue-700" />
                  Tự động lật
                </label>
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={hideDefinition} onChange={() => setHideDefinition((value) => !value)} className="h-4 w-4 rounded border-slate-300 text-blue-700" />
                  Ẩn nghĩa
                </label>
              </div>
            </div>

            <div className="mx-auto max-w-3xl space-y-3">
              <div className="flex items-center justify-between text-sm font-bold text-slate-600">
                <span>
                  Thẻ {currentIndex + 1} / {cards.length}
                </span>
                <span>{progress}%</span>
              </div>
              <div className="h-3 rounded-full bg-slate-200">
                <div className="h-3 rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <div className="mx-auto flex max-w-3xl justify-end gap-2">
              <button
                type="button"
                onClick={toggleStar}
                className={`rounded-full px-4 py-2 text-sm font-bold shadow-sm transition ${
                  starredIds.has(currentCard.term_id) ? "bg-amber-400 text-white" : "bg-white text-slate-500 ring-1 ring-slate-200 hover:text-amber-700"
                }`}
                aria-label="Đánh dấu sao thẻ này"
                aria-pressed={starredIds.has(currentCard.term_id)}
              >
                <Star className={`h-5 w-5 ${starredIds.has(currentCard.term_id) ? "fill-current" : ""}`} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => playAudio(currentCard)}
                className="rounded-full bg-white px-4 py-2 text-sm font-bold text-blue-700 shadow-sm ring-1 ring-slate-200 transition hover:bg-blue-50"
                aria-label="Nghe phát âm"
              >
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={flipCard}
              className="group mx-auto block h-[300px] w-full max-w-3xl cursor-pointer [perspective:1200px] sm:h-[330px]"
              aria-label="Lật thẻ"
            >
              <div className={`relative h-full w-full transition-transform duration-[380ms] [transform-style:preserve-3d] ${isFlipped ? "[transform:rotateY(180deg)]" : ""}`}>
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm [backface-visibility:hidden] sm:p-8">
                  <p className="text-xs font-semibold text-blue-700">Mặt trước</p>
                  <div className="mt-7 flex items-center gap-3">
                    <h2 className="text-4xl font-bold text-slate-900 sm:text-5xl">{currentCard.term}</h2>
                  </div>
                  {currentCard.pronunciation && <p className="mt-4 text-xl font-semibold text-blue-700">{currentCard.pronunciation}</p>}
                  {currentCard.part_of_speech && <p className="mt-3 rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-500">{currentCard.part_of_speech}</p>}
                  <p className="mt-7 text-sm font-medium text-slate-500">Bấm vào thẻ để lật</p>
                </div>

                <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto rounded-2xl border border-blue-100 bg-white p-6 text-center shadow-sm [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-8">
                  <p className="text-xs font-semibold text-blue-700">Mặt sau</p>
                  <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">{currentCard.term}</h2>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    {currentCard.part_of_speech && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500">{currentCard.part_of_speech}</span>}
                    {currentCard.pronunciation && <span className="text-base font-semibold text-blue-700">{currentCard.pronunciation}</span>}
                  </div>
                  <p className="mt-5 text-2xl font-bold text-slate-800 sm:text-3xl">{hideDefinition ? "••••••" : currentCard.definition}</p>
                  {currentCard.example && (
                    <div className="mt-6 w-full rounded-2xl bg-slate-50 p-4 text-left">
                      <p className="text-xs font-bold text-slate-500">Ví dụ</p>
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
                  <button onClick={() => submitReview(1)} className="group relative overflow-hidden rounded-2xl bg-white p-4 text-center ring-1 ring-red-100 transition hover:bg-red-50 hover:ring-red-200">
                    <span className="block text-xs font-bold text-red-700">Quên</span>
                    <span className="mt-1 block text-xs text-red-700">Chưa nhớ được</span>
                  </button>
                  <button onClick={() => submitReview(2)} className="group relative overflow-hidden rounded-2xl bg-white p-4 text-center ring-1 ring-amber-100 transition hover:bg-amber-50 hover:ring-amber-200">
                    <span className="block text-xs font-bold text-amber-700">Khó</span>
                    <span className="mt-1 block text-xs text-amber-700">Nhớ nhưng mất công</span>
                  </button>
                  <button onClick={() => submitReview(3)} className="group relative overflow-hidden rounded-2xl bg-white p-4 text-center ring-1 ring-blue-100 transition hover:bg-blue-50 hover:ring-blue-200">
                    <span className="block text-xs font-bold text-blue-700">Tốt</span>
                    <span className="mt-1 block text-xs text-blue-700">Nhớ đúng</span>
                  </button>
                  <button onClick={() => submitReview(5)} className="group relative overflow-hidden rounded-2xl bg-white p-4 text-center ring-1 ring-emerald-100 transition hover:bg-emerald-50 hover:ring-emerald-200">
                    <span className="block text-xs font-bold text-emerald-700">Dễ</span>
                    <span className="mt-1 block text-xs text-emerald-700">Nhớ ngay</span>
                  </button>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="grid grid-cols-3 gap-2 sm:flex sm:gap-3">
                  <button onClick={goToPrevious} disabled={currentIndex === 0} className="ui-btn ui-btn-outline ui-btn-lg">
                    Trước
                  </button>
                  <button onClick={flipCard} className="ui-btn ui-btn-outline ui-btn-lg">
                    {isFlipped ? "Xem từ" : "Lật thẻ"}
                  </button>
                  {!isFlipped && (
                    <button onClick={goToNext} className="ui-btn ui-btn-outline ui-btn-lg">
                      Bỏ qua
                    </button>
                  )}
                </div>

                <button
                  onClick={toggleMastered}
                  className={`rounded-2xl px-5 py-3 text-sm font-bold shadow-sm transition ${
                    masteredIds.has(currentCard.term_id) ? "bg-emerald-500 text-white" : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                  }`}
                >
                  {masteredIds.has(currentCard.term_id) ? "Đã thuộc" : "Đánh dấu đã thuộc"}
                </button>
              </div>
            </div>

            <div className="mx-auto hidden max-w-3xl flex-wrap justify-center gap-6 text-sm text-slate-600 md:flex">
              <span>Phím ←: thẻ trước</span>
              <span>Phím →: thẻ sau</span>
              <span>Phím cách: lật thẻ</span>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
