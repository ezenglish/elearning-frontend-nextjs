"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { flashcardService } from "@/services/flashcard";
import { Flashcard, MatchGame } from "@/types/flashcard";

type PageProps = { params: Promise<{ setId: string }> };
type LeftItem = { term_id: string; term: string };
type RightItem = { definition: string };

function shuffle<T>(items: T[]) {
  return [...items].sort(() => Math.random() - 0.5);
}

export default function MatchModePage({ params }: PageProps) {
  const { setId } = use(params);
  const [left, setLeft] = useState<LeftItem[]>([]);
  const [right, setRight] = useState<RightItem[]>([]);
  const [selectedTermId, setSelectedTermId] = useState("");
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [startedAt] = useState(Date.now());
  const [result, setResult] = useState<{ score?: number; time?: number }>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadMatch() {
      try {
        setIsLoading(true);
        const game = await flashcardService.getMatchGame(setId).catch(async () => {
          const cards = await flashcardService.getStudyFlashcards(setId).catch(() => flashcardService.getFlashcards(setId));
          return {
            left: cards.map((card: Flashcard) => ({ term_id: card.term_id, term: card.term })),
            right: shuffle(cards.map((card: Flashcard) => ({ definition: card.definition }))),
          } as MatchGame;
        });

        setLeft(game.left.map((item) => ({ term_id: item.term_id, term: item.term })));
        setRight(game.right.map((item) => ({ definition: item.definition })));
      } catch (error) {
        console.error("Failed to load match game", error);
      } finally {
        setIsLoading(false);
      }
    }

    loadMatch();
  }, [setId]);

  const completedCount = Object.keys(matches).length;
  const elapsedSeconds = result?.time ?? Math.round((Date.now() - startedAt) / 1000);

  const selectDefinition = (definition: string) => {
    if (!selectedTermId || Object.values(matches).includes(definition)) return;
    setMatches((current) => ({ ...current, [selectedTermId]: definition }));
    setSelectedTermId("");
  };

  const submit = async () => {
    const payload = Object.entries(matches).map(([termId, definition]) => ({ termId, definition }));
    try {
      const response = await flashcardService.submitMatch(setId, { matches: payload });
      setResult({ score: response.score ?? payload.length, time: response.time ?? Math.round((Date.now() - startedAt) / 1000) });
    } catch (error) {
      console.error("Failed to submit match", error);
      setResult({ score: payload.length, time: Math.round((Date.now() - startedAt) / 1000) });
    }
  };

  return (
    <DashboardLayout requiredRole="student" roleLabel="Học viên" title="Match Mode" sidebarItems={STUDENT_SIDEBAR_ITEMS}>
      {isLoading ? (
        <div className="flex justify-center py-20"><div className="h-9 w-9 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" /></div>
      ) : (
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <Link href={`/dashboard/student/flashcards/${setId}`} className="text-sm font-semibold text-blue-600 hover:text-blue-700">← Study Set Detail</Link>
              <h1 className="mt-2 text-3xl font-black text-slate-900">Match Mode</h1>
              <p className="mt-1 text-sm text-slate-500">Chọn/kéo term bên trái rồi nối với definition bên phải.</p>
            </div>
            <div className="rounded-2xl bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200">
              {completedCount}/{left.length} matched
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <h2 className="font-bold text-slate-900">Terms</h2>
              <div className="mt-4 space-y-3">
                {left.map((item) => (
                  <button
                    draggable
                    key={item.term_id}
                    type="button"
                    onClick={() => setSelectedTermId(item.term_id)}
                    disabled={Boolean(matches[item.term_id]) || Boolean(result)}
                    className={`w-full rounded-2xl border p-4 text-left font-bold transition ${
                      matches[item.term_id]
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : selectedTermId === item.term_id
                          ? "border-blue-400 bg-blue-50 text-blue-700"
                          : "border-slate-200 bg-white text-slate-800 hover:border-blue-300"
                    }`}
                  >
                    {item.term}
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <h2 className="font-bold text-slate-900">Definitions</h2>
              <div className="mt-4 space-y-3">
                {right.map((item) => {
                  const used = Object.values(matches).includes(item.definition);
                  return (
                    <button
                      key={item.definition}
                      type="button"
                      onClick={() => selectDefinition(item.definition)}
                      disabled={used || Boolean(result)}
                      className={`w-full rounded-2xl border p-4 text-left font-semibold transition ${
                        used ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-800 hover:border-blue-300 hover:bg-blue-50"
                      }`}
                    >
                      {item.definition}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <button
            type="button"
            onClick={submit}
            disabled={completedCount !== left.length || Boolean(result)}
            className="rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-100 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Complete Match
          </button>

          {result && (
            <section className="grid gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2">
              <div><p className="text-sm font-bold uppercase text-slate-400">Score</p><p className="mt-2 text-3xl font-black text-blue-600">{result.score}/{left.length}</p></div>
              <div><p className="text-sm font-bold uppercase text-slate-400">Time</p><p className="mt-2 text-3xl font-black text-slate-900">{result.time ?? elapsedSeconds}s</p></div>
            </section>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}