"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Shuffle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import DashboardLayout from "@/components/dashboard/Layout";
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
  const title = studySet?.title?.trim() || "Bộ thẻ";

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
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Ghép cặp" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Đang tải...</span>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <div className="mx-auto max-w-6xl space-y-6">
          <div>
            <Link
              href={`/dashboard/student/flashcards/${setId}`}
              className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Về bộ thẻ
            </Link>
            <div className="soft-card p-5 sm:p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h2>
                  <p className="mt-1 max-w-xl text-slate-600">
                    Chọn một từ rồi chọn nghĩa phù hợp. Cặp đúng sẽ biến mất, cặp sai sẽ báo đỏ để bạn thử lại.
                  </p>
                </div>
                <dl className="flex gap-8">
                  {[
                    ["Thời gian", formatTime(currentElapsedSeconds)],
                    ["Đã ghép", `${completedCount}/${totalPairs}`],
                    ["Kỷ lục", bestTime ? formatTime(bestTime) : "Chưa có"],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-sm text-slate-600">{label}</dt>
                      <dd className="text-xl font-bold tabular-nums text-slate-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <Progress value={progressPercent} aria-label="Số cặp đã ghép" className="mt-5" />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Độ khó">
                  {DIFFICULTY_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={difficulty === option.value}
                      onClick={() => changeDifficulty(option.value)}
                      className={`ui-btn ${difficulty === option.value ? "ui-btn-secondary" : "ui-btn-outline"}`}
                    >
                      {option.label} ({Math.min(option.limit, allPairs.length || SAMPLE_PAIRS.length)} cặp)
                    </button>
                  ))}
                </div>
                <button type="button" onClick={handleShuffle} disabled={Boolean(completedAt)} className="ui-btn ui-btn-outline">
                  <Shuffle className="h-4 w-4" aria-hidden="true" />
                  Xáo trộn
                </button>
              </div>
            </div>
          </div>

          {completedAt ? (
            <section className="soft-card p-8 text-center ">
              <p className="mt-5 text-sm font-bold text-emerald-700">Hoàn thành</p>
              <h2 className="mt-2 text-4xl font-bold text-slate-900">Đã ghép hết các cặp</h2>

              <div className="mx-auto mt-6 grid max-w-2xl gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-5">
                  <p className="text-xs font-bold text-slate-500">Thời gian</p>
                  <p className="mt-2 text-3xl font-bold text-blue-700">{formatTime(currentElapsedSeconds)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-5">
                  <p className="text-xs font-bold text-slate-500">Tỉ lệ đúng</p>
                  <p className="mt-2 text-3xl font-bold text-emerald-700">{accuracy}%</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-5">
                  <p className="text-xs font-bold text-slate-500">Kỷ lục</p>
                  <p className="mt-2 text-3xl font-bold text-blue-700">{bestTime ? formatTime(bestTime) : "Chưa có"}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={restart}
                  className="ui-btn ui-btn-primary ui-btn-lg"
                >
                  Chơi lại
                </button>
                <Link
                  href={`/dashboard/student/flashcards/${setId}`}
                  className="ui-btn ui-btn-outline ui-btn-lg"
                >
                  Về bộ thẻ
                </Link>
              </div>
            </section>
          ) : (
            <section className="soft-card p-4  sm:p-6">
              <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{totalPairs} cặp từ</h2>
                  <p className="text-sm font-semibold text-slate-500">Thẻ được xáo trộn ở mỗi lượt chơi.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:gap-5">
                <div className="space-y-3">
                  {termCards.map((card) => (
                    <button
                      key={`term-${card.term_id}`}
                      type="button"
                      onClick={() => handleCardClick(card)}
                      className={`min-h-[64px] w-full cursor-pointer rounded-2xl border px-3 py-3 text-left text-sm font-semibold sm:px-5 sm:py-4 sm:text-base shadow-sm transition duration-300 ${cardClassName(card)}`}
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
                      className={`min-h-[64px] w-full cursor-pointer rounded-2xl border px-3 py-3 text-left text-sm font-semibold sm:px-5 sm:py-4 sm:text-base shadow-sm transition duration-300 ${cardClassName(card)}`}
                    >
                      {card.definition}
                    </button>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
