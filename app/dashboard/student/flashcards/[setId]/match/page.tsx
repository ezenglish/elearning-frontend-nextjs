"use client";

import Link from "next/link";
import { use, useEffect, useMemo, useRef, useState } from "react";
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
  { value: "easy", label: "Easy", limit: 6 },
  { value: "medium", label: "Medium", limit: 8 },
  { value: "hard", label: "Hard", limit: 12 },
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
  const difficultyLimit = DIFFICULTY_OPTIONS.find((option) => option.value === difficulty)?.limit ?? 8;
  const title = studySet?.title?.trim() || "Business Vocabulary";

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
      return "pointer-events-none scale-95 border-emerald-200 bg-emerald-50 text-emerald-600 opacity-0";
    }

    if (feedback === "correct") {
      return "scale-95 border-emerald-400 bg-emerald-100 text-emerald-800 shadow-emerald-100";
    }

    if (feedback === "wrong") {
      return "translate-x-1 border-rose-400 bg-rose-100 text-rose-800 shadow-rose-100";
    }

    if (isSelected) {
      return "border-blue-500 bg-blue-50 text-blue-700 shadow-blue-100 ring-4 ring-blue-100";
    }

    return "border-slate-200 bg-white text-slate-800 shadow-slate-100 hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50 hover:shadow-lg";
  };

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Match Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
        </div>
      ) : (
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-700 p-6 text-white shadow-xl shadow-blue-100">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-bold text-blue-100 hover:text-white">
                  ← Study Set Detail
                </Link>
                <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-blue-100">{title}</p>
                <h1 className="mt-2 text-4xl font-black">Match Mode</h1>
                <p className="mt-2 max-w-2xl text-sm font-medium text-blue-50">
                  Click một term rồi chọn definition phù hợp. Ghép đúng sẽ biến mất, ghép sai sẽ báo đỏ để bạn thử lại.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[380px]">
                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <p className="text-xs font-bold uppercase text-blue-100">Timer</p>
                  <p className="mt-1 text-3xl font-black tabular-nums">{formatTime(currentElapsedSeconds)}</p>
                </div>
                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <p className="text-xs font-bold uppercase text-blue-100">Progress</p>
                  <p className="mt-1 text-3xl font-black">
                    {completedCount} / {totalPairs}
                  </p>
                </div>
                <div className="rounded-2xl bg-white/15 p-4 backdrop-blur">
                  <p className="text-xs font-bold uppercase text-blue-100">Best Time</p>
                  <p className="mt-1 text-3xl font-black tabular-nums">{bestTime ? formatTime(bestTime) : "—"}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-emerald-300 transition-all duration-500" style={{ width: `${progressPercent}%` }} />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {DIFFICULTY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => changeDifficulty(option.value)}
                    className={`rounded-full px-4 py-2 text-sm font-black transition ${
                      difficulty === option.value ? "bg-white text-blue-700" : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    {option.label} · {Math.min(option.limit, allPairs.length || SAMPLE_PAIRS.length)} pairs
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleShuffle}
                disabled={Boolean(completedAt)}
                className="rounded-full bg-white px-4 py-2 text-sm font-black text-blue-700 shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Shuffle
              </button>
            </div>
          </div>

          {completedAt ? (
            <section className="rounded-[2rem] bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-100 text-4xl">🏆</div>
              <p className="mt-5 text-sm font-black uppercase tracking-[0.2em] text-emerald-600">Completed</p>
              <h2 className="mt-2 text-4xl font-black text-slate-900">Excellent!</h2>

              <div className="mx-auto mt-6 grid max-w-2xl gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-slate-50 p-5">
                  <p className="text-xs font-black uppercase text-slate-400">Your Time</p>
                  <p className="mt-2 text-3xl font-black text-blue-600">{formatTime(currentElapsedSeconds)}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-5">
                  <p className="text-xs font-black uppercase text-slate-400">Accuracy</p>
                  <p className="mt-2 text-3xl font-black text-emerald-600">{accuracy}%</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-5">
                  <p className="text-xs font-black uppercase text-slate-400">Best Time</p>
                  <p className="mt-2 text-3xl font-black text-violet-600">{bestTime ? formatTime(bestTime) : "—"}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={restart}
                  className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-black text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700"
                >
                  Play Again
                </button>
                <Link
                  href={`/dashboard/student/flashcards/${setId}`}
                  className="rounded-2xl border border-slate-200 px-6 py-3 text-sm font-black text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                >
                  Back
                </Link>
              </div>
            </section>
          ) : (
            <section className="rounded-[2rem] bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-6">
              <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-xl font-black text-slate-900">{totalPairs} Terms</h2>
                  <p className="text-sm font-semibold text-slate-500">Click to match. Cards are shuffled every round.</p>
                </div>
                <p className="rounded-full bg-slate-100 px-4 py-2 text-sm font-black text-slate-600">
                  {difficultyLimit > allPairs.length ? allPairs.length : difficultyLimit} pairs selected
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2 md:gap-5">
                <div className="space-y-3">
                  {termCards.map((card) => (
                    <button
                      key={`term-${card.term_id}`}
                      type="button"
                      onClick={() => handleCardClick(card)}
                      className={`min-h-[64px] w-full cursor-grab rounded-2xl border px-5 py-4 text-left text-base font-black shadow-sm transition duration-300 active:cursor-grabbing ${cardClassName(card)}`}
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
                      className={`min-h-[64px] w-full cursor-pointer rounded-2xl border px-5 py-4 text-left text-base font-bold shadow-sm transition duration-300 ${cardClassName(card)}`}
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