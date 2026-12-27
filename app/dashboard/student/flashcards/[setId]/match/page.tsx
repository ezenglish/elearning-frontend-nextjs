"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { Shuffle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
import { StudyFinish } from "@/components/flashcards/StudyParts";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { flashcardService } from "@/services/flashcard";
import { Flashcard, StudySet } from "@/types/flashcard";

type PageProps = { params: Promise<{ setId: string }> };
type MatchPair = { term_id: string; term: string; definition: string };
type MatchCard = MatchPair & { side: "term" | "definition" };
type Difficulty = "easy" | "medium" | "hard";
type Feedback = "correct" | "wrong";

const SAMPLE_PAIRS: MatchPair[] = [
  { term_id: "sample-efficient", term: "efficient", definition: "hiệu quả" },
  { term_id: "sample-conference", term: "conference", definition: "hội nghị" },
  { term_id: "sample-invoice", term: "invoice", definition: "hóa đơn" },
  { term_id: "sample-purchase", term: "purchase", definition: "mua hàng" },
];

const DIFFICULTY_OPTIONS: Array<{ value: Difficulty; label: string; limit: number }> = [
  { value: "easy", label: "Dễ", limit: 6 },
  { value: "medium", label: "Vừa", limit: 8 },
  { value: "hard", label: "Khó", limit: 12 },
];

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

function formatTime(seconds: number) {
  if (seconds < 60) return `${seconds.toFixed(1)}s`;

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function normalizeCards(cards: Flashcard[]): MatchPair[] {
  return cards
    .filter((card) => card.term?.trim() && card.definition?.trim())
    .map((card, index) => ({
      term_id: card.term_id || `term-${index}`,
      term: card.term.trim(),
      definition: card.definition.trim(),
    }));
}

export default function MatchModePage({ params }: PageProps) {
  const { setId } = use(params);
  const [studySet, setStudySet] = useState<StudySet>();
  const [allPairs, setAllPairs] = useState<MatchPair[]>([]);
  const [gamePairs, setGamePairs] = useState<MatchPair[]>([]);
  const [termCards, setTermCards] = useState<MatchCard[]>([]);
  const [definitionCards, setDefinitionCards] = useState<MatchCard[]>([]);
  const [selectedCard, setSelectedCard] = useState<MatchCard>();
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [feedbackById, setFeedbackById] = useState<Record<string, Feedback>>({});
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [startedAt, setStartedAt] = useState(Date.now());
  const [completedAt, setCompletedAt] = useState<number>();
  const [bestTime, setBestTime] = useState<number>();
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [matchHistory, setMatchHistory] = useState<Array<{ termId: string; isCorrect: boolean; responseTime: number }>>([]);
  const [lastActionTime, setLastActionTime] = useState(Date.now());
  const [isLoading, setIsLoading] = useState(true);
  const hasSubmittedRef = useRef(false);

  const completedCount = matchedIds.length;
  const totalPairs = gamePairs.length;
  const progressPercent = totalPairs ? Math.round((completedCount / totalPairs) * 100) : 0;
  const currentElapsedSeconds = (completedAt ? completedAt - startedAt : elapsedMs) / 1000;
  const accuracy = completedCount + wrongAttempts > 0 ? Math.round((completedCount / (completedCount + wrongAttempts)) * 100) : 100;
  const bestTimeKey = useMemo(() => `match-best-time:${setId}:${difficulty}`, [setId, difficulty]);

  const startRound = (pairs: MatchPair[], selectedDifficulty = difficulty) => {
    const limit = DIFFICULTY_OPTIONS.find((option) => option.value === selectedDifficulty)?.limit ?? 8;
    const selectedPairs = shuffle(pairs).slice(0, Math.min(limit, pairs.length));

    setGamePairs(selectedPairs);
    setTermCards(shuffle(selectedPairs.map((pair) => ({ ...pair, side: "term" as const }))));
    setDefinitionCards(shuffle(selectedPairs.map((pair) => ({ ...pair, side: "definition" as const }))));
    setSelectedCard(undefined);
    setMatchedIds([]);
    setFeedbackById({});
    setWrongAttempts(0);
    const now = Date.now();
    setStartedAt(now);
    setLastActionTime(now);
    setElapsedMs(0);
    setCompletedAt(undefined);
    setMatchHistory([]);
    hasSubmittedRef.current = false;
  };

  useEffect(() => {
    async function loadMatch() {
      try {
        setIsLoading(true);

        const [setDetails, cards] = await Promise.all([
          flashcardService.getPublicStudySetDetails(setId).catch(() => flashcardService.getStudySetDetails(setId).catch(() => undefined)),
          flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId).catch(() => [] as Flashcard[])),
        ]);

        const pairs = normalizeCards(cards);
        const playablePairs = pairs.length ? pairs : SAMPLE_PAIRS;

        setStudySet(setDetails);
        setAllPairs(playablePairs);
        startRound(playablePairs, difficulty);
      } catch (error) {
        console.error("Failed to load match game", error);
        notify.error(
          getApiErrorMessage(error, "Không thể tải dữ liệu trò chơi ghép cặp. Đang dùng dữ liệu mẫu.")
        );
        setAllPairs(SAMPLE_PAIRS);
        startRound(SAMPLE_PAIRS, difficulty);
      } finally {
        setIsLoading(false);
      }
    }

    loadMatch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setId]);

  useEffect(() => {
    const storedBest = Number(localStorage.getItem(bestTimeKey));
    setBestTime(Number.isFinite(storedBest) && storedBest > 0 ? storedBest : undefined);
  }, [bestTimeKey]);

  useEffect(() => {
    if (completedAt || isLoading) return;

    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 100);

    return () => window.clearInterval(timer);
  }, [completedAt, isLoading, startedAt]);

  useEffect(() => {
    if (!totalPairs || completedCount !== totalPairs || completedAt) return;

    const finishedAt = Date.now();
    const finalTime = finishedAt - startedAt;
    setCompletedAt(finishedAt);

    const finalSeconds = finalTime / 1000;
    if (!bestTime || finalSeconds < bestTime) {
      setBestTime(finalSeconds);
      localStorage.setItem(bestTimeKey, String(finalSeconds));
    }
  }, [bestTime, bestTimeKey, completedAt, completedCount, startedAt, totalPairs]);

  useEffect(() => {
    if (!completedAt || hasSubmittedRef.current) return;

    hasSubmittedRef.current = true;
    const finalTimeInSeconds = Math.max(0, Math.round((completedAt - startedAt) / 1000));

    flashcardService
      .submitMatch(setId, {
        correctPairs: completedCount,
        totalPairs,
        time: finalTimeInSeconds,
        matches: matchHistory,
      })
      .catch((error) => {
        console.error("Failed to submit match result", error);
        notify.error(
          getApiErrorMessage(error, "Không thể lưu kết quả ghép cặp. Vui lòng thử lại.")
        );
      });
  }, [completedAt, completedCount, setId, startedAt, totalPairs, matchHistory]);

  const changeDifficulty = (nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty);
    if (allPairs.length) startRound(allPairs, nextDifficulty);
  };

  const restart = () => {
    startRound(allPairs.length ? allPairs : SAMPLE_PAIRS, difficulty);
  };

  const handleShuffle = () => {
    setTermCards((current) => shuffle(current));
    setDefinitionCards((current) => shuffle(current));
    setSelectedCard(undefined);
  };

  const handleCardClick = (card: MatchCard) => {
    if (completedAt || matchedIds.includes(card.term_id) || feedbackById[card.term_id]) return;

    if (!selectedCard) {
      setSelectedCard(card);
      return;
    }

    if (selectedCard.term_id === card.term_id && selectedCard.side === card.side) {
      setSelectedCard(undefined);
      return;
    }

    if (selectedCard.side === card.side) {
      setSelectedCard(card);
      return;
    }

    if (selectedCard.term_id === card.term_id) {
      setFeedbackById((current) => ({ ...current, [card.term_id]: "correct" }));
      setSelectedCard(undefined);

      window.setTimeout(() => {
        setMatchedIds((current) => (current.includes(card.term_id) ? current : [...current, card.term_id]));
        setFeedbackById((current) => {
          const next = { ...current };
          delete next[card.term_id];
          return next;
        });
      }, 550);
      return;
    }

    const wrongIds = [selectedCard.term_id, card.term_id];
    setWrongAttempts((current) => current + 1);
    setFeedbackById((current) => ({
      ...current,
      [selectedCard.term_id]: "wrong",
      [card.term_id]: "wrong",
    }));

    window.setTimeout(() => {
      setFeedbackById((current) => {
        const next = { ...current };
        wrongIds.forEach((id) => delete next[id]);
        return next;
      });
      setSelectedCard(undefined);
    }, 650);
  };

  const cardClassName = (card: MatchCard) => {
    const isSelected = selectedCard?.term_id === card.term_id && selectedCard.side === card.side;
    const feedback = feedbackById[card.term_id];
    const isMatched = matchedIds.includes(card.term_id);

    if (isMatched) {
      return "pointer-events-none scale-95 border-emerald-200 bg-emerald-50 text-emerald-700 opacity-0";
    }

    if (feedback === "correct") {
      return "scale-95 border-emerald-400 bg-emerald-100 text-emerald-800";
    }

    if (feedback === "wrong") {
      return "translate-x-1 border-red-400 bg-red-100 text-red-800";
    }

    if (isSelected) {
      return "border-blue-500 bg-blue-50 text-blue-700 ring-2 ring-primary";
    }

    return "border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50";
  };

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Ghép cặp"
      subtitle="Chọn một từ rồi chọn nghĩa phù hợp."
      back={{ label: "Về bộ thẻ", href: `/dashboard/student/flashcards/${setId}` }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      {isLoading ? (
        <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Đang tải...</span>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            <dl className="flex flex-wrap gap-x-8 gap-y-3">
              {[
                ["Thời gian", formatTime(currentElapsedSeconds)],
                ["Đã ghép", `${completedCount}/${totalPairs}`],
                ["Kỷ lục", bestTime ? formatTime(bestTime) : "Chưa có"],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-slate-600">{label}</dt>
                  <dd className="text-[1.375rem] font-bold leading-8 tabular-nums text-slate-900">{value}</dd>
                </div>
              ))}
            </dl>
                <div className="flex flex-wrap gap-2" role="group" aria-label="Độ khó">
                  {DIFFICULTY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={difficulty === option.value}
                      onClick={() => changeDifficulty(option.value)}
                      className={`ui-btn ui-btn-sm ${difficulty === option.value ? "ui-btn-secondary" : "ui-btn-outline"}`}
                    >
                      {option.label} ({Math.min(option.limit, allPairs.length || SAMPLE_PAIRS.length)} cặp)
                    </button>
                  ))}
                </div>
          </div>
          <Progress value={progressPercent} aria-label="Số cặp đã ghép" />

          {completedAt ? (
            <StudyFinish
              title={`Đã ghép hết ${totalPairs} cặp`}
              facts={[
                ["Thời gian", formatTime(currentElapsedSeconds)],
                ["Tỉ lệ đúng", `${accuracy}%`],
                ["Kỷ lục", bestTime ? formatTime(bestTime) : "Chưa có"],
              ]}
            >
              <button type="button" onClick={restart} className="ui-btn ui-btn-primary">
                Chơi lại
              </button>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="ui-btn ui-btn-outline">
            Về bộ thẻ
          </Link>
            </StudyFinish>
          ) : (
            <section aria-label="Các thẻ cần ghép" className="space-y-5">
              <div className="grid grid-cols-2 gap-3 md:gap-5">
                <div className="space-y-3">
                  {termCards.map((card) => (
                    <button
                      key={`term-${card.term_id}`}
                      type="button"
                      onClick={() => handleCardClick(card)}
                      className={`focus-ring min-h-[72px] w-full cursor-pointer break-words rounded-2xl border px-3 py-3 text-center text-sm font-semibold transition duration-300 sm:px-5 sm:text-base ${cardClassName(card)}`}
                    >
                      {card.term}
                    </button>
                  ))}
                </div>

                <div className="space-y-3">
                  {definitionCards.map((card) => (
                    <button
                      key={`definition-${card.term_id}`}
                      type="button"
                      onClick={() => handleCardClick(card)}
                      className={`focus-ring min-h-[72px] w-full cursor-pointer break-words rounded-2xl border px-3 py-3 text-center text-sm font-semibold transition duration-300 sm:px-5 sm:text-base ${cardClassName(card)}`}
                    >
                      {card.definition}
                    </button>
                  ))}
                </div>
              </div>
              <button type="button" onClick={handleShuffle} className="ui-btn ui-btn-outline">
                <Shuffle className="h-5 w-5" aria-hidden="true" />
                Xáo trộn
              </button>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
