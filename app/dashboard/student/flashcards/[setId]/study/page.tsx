"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff, Pause, Play, Shuffle, Star, Volume2 } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { RatingButtons, StudyFinish, StudyProgress } from "@/components/flashcards/StudyParts";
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

const optionClass = (on: boolean) => `ui-btn ui-btn-sm ${on ? "ui-btn-secondary" : "ui-btn-outline"}`;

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
          getApiErrorMessage(error, "Không thể tải bộ thẻ. Vui lòng thử lại.")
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
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={studySetTitle || "Học bằng flashcard"}
      subtitle={totalTerms ? `${totalTerms} từ${studySetDescription ? `. ${studySetDescription}` : ""}` : undefined}
      back={{ label: "Về bộ thẻ", href: `/dashboard/student/flashcards/${setId}` }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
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
          <div className="mx-auto max-w-2xl soft-card p-10 text-center">
            <h2 className="text-xl font-bold text-slate-900">Chưa có flashcard để học</h2>
            <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-primary ui-btn-lg mt-4">
              Về bộ thẻ
            </Link>
          </div>
        ) : isFinished ? (
          <StudyFinish
            title={`Bạn đã học hết ${cards.length} thẻ`}
            facts={[
              ["Số thẻ đã học", `${cards.length}/${cards.length}`],
              ["Tỉ lệ nhớ", `${accuracy}%`],
            ]}
          >
            <Link href={`/dashboard/student/flashcards/${setId}/test`} className="ui-btn ui-btn-primary">
              Kiểm tra
            </Link>
            <Link href={`/dashboard/student/flashcards/${setId}/learn`} className="ui-btn ui-btn-outline">
              Học theo câu hỏi
            </Link>
            <button type="button" onClick={restart} className="ui-btn ui-btn-outline">
              Học lại từ đầu
            </button>
          </StudyFinish>
        ) : (
          <div className="mx-auto max-w-[760px] space-y-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" aria-pressed={isShuffle} onClick={handleShuffleChange} className={optionClass(isShuffle)}>
                <Shuffle className="h-4 w-4" aria-hidden="true" />
                Xáo trộn
              </button>
              <button type="button" aria-pressed={isAutoPlay} onClick={() => setIsAutoPlay((value) => !value)} className={optionClass(isAutoPlay)}>
                {isAutoPlay ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                Tự động lật
              </button>
              <button type="button" aria-pressed={hideDefinition} onClick={() => setHideDefinition((value) => !value)} className={optionClass(hideDefinition)}>
                {hideDefinition ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                Ẩn nghĩa
              </button>
            </div>

            <StudyProgress label={`Thẻ ${currentIndex + 1}/${cards.length}`} value={progress} />

            <div className="relative">
              <button
                type="button"
                onClick={flipCard}
                className="focus-ring block h-[340px] w-full cursor-pointer rounded-[20px] [perspective:1200px]"
                aria-label="Lật thẻ"
              >
                <div className={`relative h-full w-full transition-transform duration-[380ms] [transform-style:preserve-3d] motion-reduce:transition-none ${isFlipped ? "[transform:rotateY(180deg)]" : ""}`}>
                  <div aria-hidden={isFlipped} className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-[20px] border border-border bg-white px-6 py-16 text-center [backface-visibility:hidden]">
                    <span className="max-w-full break-words text-3xl font-bold leading-tight text-slate-900 sm:text-[2.125rem]">{currentCard.term}</span>
                    <span className="text-slate-600">
                      {[currentCard.pronunciation, currentCard.part_of_speech].filter(Boolean).join(" ")}
                    </span>
                    <span className="text-sm text-slate-600">Bấm vào thẻ để lật</span>
                  </div>

                  <div aria-hidden={!isFlipped} className="absolute inset-0 overflow-y-auto rounded-[20px] border border-border bg-white px-6 py-14 text-center [backface-visibility:hidden] [transform:rotateY(180deg)]">
                    <span className="flex min-h-full flex-col items-center justify-center gap-3">
                      <span className="text-slate-600">
                        {currentCard.term}
                        {currentCard.pronunciation || currentCard.part_of_speech
                          ? `, ${[currentCard.pronunciation, currentCard.part_of_speech].filter(Boolean).join(" ")}`
                          : ""}
                      </span>
                      <span className="max-w-full break-words text-2xl font-bold leading-tight text-slate-900 sm:text-[1.75rem]">
                        {hideDefinition ? "Nghĩa đang ẩn" : currentCard.definition}
                      </span>
                      {currentCard.example ? (
                        <span className="block w-full max-w-xl rounded-xl bg-slate-50 p-4 text-slate-900">
                          {currentCard.example}
                          {currentCard.example_translation ? (
                            <span className="mt-1 block text-sm text-slate-600">{currentCard.example_translation}</span>
                          ) : null}
                        </span>
                      ) : null}
                    </span>
                  </div>
                </div>
              </button>

              <div className="absolute right-3 top-3 flex gap-2">
                <button type="button" onClick={() => playAudio(currentCard)} className="ui-btn ui-btn-outline ui-btn-icon" aria-label="Nghe phát âm">
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={toggleStar}
                  className="ui-btn ui-btn-outline ui-btn-icon"
                  aria-label="Đánh dấu sao thẻ này"
                  aria-pressed={starredIds.has(currentCard.term_id)}
                >
                  <Star className={`h-5 w-5 ${starredIds.has(currentCard.term_id) ? "fill-amber-500 text-amber-500" : ""}`} aria-hidden="true" />
                </button>
              </div>
            </div>

            {isFlipped ? (
              <>
                <RatingButtons onRate={submitReview} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <button type="button" onClick={flipCard} className="ui-btn ui-btn-outline">
                    Xem từ
                  </button>
                  <button type="button" onClick={toggleMastered} className="ui-btn ui-btn-outline">
                    {masteredIds.has(currentCard.term_id) ? "Bỏ đánh dấu đã thuộc" : "Đánh dấu đã thuộc"}
                  </button>
                </div>
              </>
            ) : (
              <div className="flex gap-3">
                <button type="button" onClick={goToPrevious} disabled={currentIndex === 0} className="ui-btn ui-btn-outline">
                  Trước
                </button>
                <button type="button" onClick={flipCard} className="ui-btn ui-btn-primary flex-1">
                  Lật thẻ
                </button>
                <button type="button" onClick={goToNext} className="ui-btn ui-btn-outline">
                  Bỏ qua
                </button>
              </div>
            )}

            <p className="hidden text-center text-sm text-slate-600 md:block">Phím cách để lật, mũi tên để đổi thẻ</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
