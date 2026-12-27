"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Volume2 } from "lucide-react";
import DataState from "@/components/dashboard/DataState";
import DashboardLayout from "@/components/dashboard/Layout";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { STUDENT_ROUTES } from "@/constants/routes";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { playWord } from "@/lib/speak";
import { flashcardService } from "@/services/flashcard";
import type { DueTerm } from "@/types/flashcard";

const RATINGS = [
  { confidence: 1, label: "Quên", hint: "Chưa nhớ được", tone: "border-red-300 text-red-800 hover:bg-red-50" },
  { confidence: 2, label: "Khó", hint: "Nhớ nhưng mất công", tone: "border-amber-300 text-amber-900 hover:bg-amber-50" },
  { confidence: 3, label: "Tốt", hint: "Nhớ đúng", tone: "border-blue-300 text-blue-800 hover:bg-blue-50" },
  { confidence: 5, label: "Dễ", hint: "Nhớ ngay", tone: "border-emerald-300 text-emerald-800 hover:bg-emerald-50" },
];

export default function DueWordsReviewPage() {
  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Ôn từ đến hạn"
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <div className="mx-auto max-w-2xl">
        <Link
          href={`${STUDENT_ROUTES.REVIEW_HOME}?tab=words`}
          className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Về trang Ôn tập
        </Link>
        <WordSession />
      </div>
    </DashboardLayout>
  );
}

function WordSession() {
  const [batch, setBatch] = useState(0);
  const [terms, setTerms] = useState<DueTerm[] | null>(null);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [saving, setSaving] = useState(false);
  const [remembered, setRemembered] = useState(0);
  const shownAtRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    flashcardService
      .getDueTerms(20)
      .then((data) => {
        if (cancelled) return;
        setTerms(data.terms);
        setTotal(data.total);
        setIndex(0);
        setRemembered(0);
        setFlipped(false);
        shownAtRef.current = Date.now();
      })
      .catch((err) => !cancelled && setError(getApiErrorMessage(err, "Không tải được từ cần ôn.")));
    return () => {
      cancelled = true;
    };
  }, [batch]);

  const term = terms?.[index];

  const rate = useCallback(
    async (confidence: number) => {
      if (!term || saving) return;
      setSaving(true);
      try {
        await flashcardService.submitFlashcardReview({
          termId: term.term_id,
          confidence,
          // A word left open while away is not minutes of study.
          responseTime: Math.min(Date.now() - shownAtRef.current, 60_000),
        });
        if (confidence > 1) setRemembered((count) => count + 1);
        setIndex((value) => value + 1);
        setFlipped(false);
        shownAtRef.current = Date.now();
      } catch (err) {
        notify.error(getApiErrorMessage(err, "Chưa lưu được kết quả. Vui lòng bấm lại."));
      } finally {
        setSaving(false);
      }
    },
    [saving, term]
  );

  useEffect(() => {
    if (!term) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, a")) return;
      if (event.code === "Space") {
        event.preventDefault();
        setFlipped((value) => !value);
      } else if (flipped && ["1", "2", "3", "4"].includes(event.key)) {
        rate(RATINGS[Number(event.key) - 1].confidence);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flipped, rate, term]);

  if (!terms || terms.length === 0) {
    return (
      <div className="soft-card">
        <DataState
          loading={!terms && !error}
          error={error}
          empty="Hôm nay không có từ nào cần ôn."
          hint="Học một bộ thẻ, hệ thống sẽ nhắc lại từng từ đúng lúc bạn sắp quên."
          action={{ label: "Mở Flashcards", href: STUDENT_ROUTES.FLASHCARDS }}
        />
      </div>
    );
  }

  if (!term) {
    const left = total - terms.length;
    return (
      <div className="soft-card p-6 text-center sm:p-10">
        <h2 className="text-2xl font-bold text-slate-900">Đã ôn {terms.length} từ</h2>
        <p className="mt-2 text-slate-600">
          Bạn nhớ {remembered}/{terms.length} từ. {left > 0 ? `Còn ${left} từ tới hạn.` : "Hết từ tới hạn hôm nay."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {left > 0 && (
            <Button className="h-12" onClick={() => setBatch(batch + 1)}>
              Ôn tiếp {Math.min(left, 20)} từ
            </Button>
          )}
          <Link href={STUDENT_ROUTES.HOME} className={`ui-btn ${left > 0 ? "ui-btn-outline" : "ui-btn-primary"} h-12`}>
            Về Tổng quan
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 flex justify-between text-sm tabular-nums text-slate-600">
          <span>
            Từ {index + 1}/{terms.length}
          </span>
          <span className="truncate pl-4">{term.study_set_title}</span>
        </div>
        <Progress value={(index / terms.length) * 100} aria-label="Số từ đã ôn" />
      </div>

      <div className="soft-card flex min-h-72 flex-col items-center justify-center p-6 text-center">
        <div className="flex items-center gap-2">
          <h2 className="break-words text-3xl font-bold text-slate-900 sm:text-4xl">{term.term}</h2>
          <button
            type="button"
            aria-label={`Nghe phát âm ${term.term}`}
            onClick={() => playWord(term)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-primary-hover hover:bg-primary-light"
          >
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-slate-600">
          {[term.pronunciation, term.part_of_speech].filter(Boolean).join(", ")}
        </p>
        {flipped ? (
          <div className="mt-6 w-full border-t border-border pt-6">
            <p className="text-xl font-semibold text-slate-900">{term.definition}</p>
            {term.example && <p className="mt-4 text-slate-700">{term.example}</p>}
            {term.example_translation && <p className="mt-1 text-sm text-slate-600">{term.example_translation}</p>}
          </div>
        ) : (
          <Button className="mt-8 h-12" onClick={() => setFlipped(true)}>
            Xem nghĩa
          </Button>
        )}
      </div>

      {flipped && (
        <div role="group" aria-label="Bạn nhớ từ này thế nào?" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {RATINGS.map(({ confidence, label, hint, tone }) => (
            <button
              key={confidence}
              type="button"
              disabled={saving}
              onClick={() => rate(confidence)}
              className={`rounded-xl border bg-surface p-3 text-center disabled:opacity-60 ${tone}`}
            >
              <span className="block font-bold">{label}</span>
              <span className="block text-sm">{hint}</span>
            </button>
          ))}
        </div>
      )}
      <p className="hidden text-center text-sm text-slate-600 md:block">
        Phím cách: xem nghĩa. Phím 1 đến 4: chọn mức nhớ.
      </p>
    </div>
  );
}
