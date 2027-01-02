"use client";

import { Minus, Plus } from "lucide-react";
import { useLocalState } from "@/hooks/useLocalState";

const TEXT_SIZES = ["0.75rem", "0.8125rem", "0.875rem", "0.9375rem", "1rem", "1.125rem", "1.25rem", "1.375rem"];
/** The saved number counts from here: 0 is the normal size, below 0 is smaller. */
const NORMAL = TEXT_SIZES.indexOf("1rem");

/** Text size, column width, proof and translation choices, kept in this browser. */
export function useReadingPreferences() {
  const [size, setSize] = useLocalState("exam-text-size", 0);
  const [showVi, setShowVi] = useLocalState("exam-show-vi", false);
  const [showProof, setShowProof] = useLocalState("exam-show-proof", false);
  const [split, setSplit] = useLocalState("exam-split", 50);
  const index = Math.min(Math.max(size + NORMAL, 0), TEXT_SIZES.length - 1);
  return {
    sizeIndex: index,
    setSizeIndex: (next: number) => setSize(Math.min(Math.max(next, 0), TEXT_SIZES.length - 1) - NORMAL),
    showVi,
    setShowVi,
    showProof,
    setShowProof,
    /** Width of the left column, in percent. */
    split,
    setSplit,
    /** `.exam-paper` and `.exam-text` read the size, the left column its width. */
    style: { "--exam-text": TEXT_SIZES[index], "--pane": `${split}%` } as React.CSSProperties,
  };
}

const stepButton =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-slate-700 hover:border-primary disabled:opacity-40";

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="inline-flex h-9 items-center gap-2 font-semibold text-slate-700"
    >
      <span
        aria-hidden="true"
        className={`flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors ${on ? "bg-primary" : "bg-slate-400"}`}
      >
        <span className={`h-4 w-4 rounded-full bg-white transition-transform ${on ? "translate-x-4" : ""}`} />
      </span>
      {label}
    </button>
  );
}

export function ReadingToolbar({
  preferences: { sizeIndex, setSizeIndex, showVi, setShowVi, showProof, setShowProof },
  canTranslate,
  canProve,
}: {
  preferences: ReturnType<typeof useReadingPreferences>;
  canTranslate: boolean;
  /** The text on screen can hold the proof of an answer. */
  canProve: boolean;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
      {canProve && <Switch label="Dẫn chứng toàn bài" on={showProof} onChange={setShowProof} />}
      {canTranslate && <Switch label="Bản dịch" on={showVi} onChange={setShowVi} />}
      <div role="group" aria-label="Cỡ chữ" className="ml-auto flex items-center gap-2">
        <span>Cỡ chữ</span>
        <button
          type="button"
          aria-label="Giảm cỡ chữ"
          className={stepButton}
          disabled={sizeIndex === 0}
          onClick={() => setSizeIndex(sizeIndex - 1)}
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label="Tăng cỡ chữ"
          className={stepButton}
          disabled={sizeIndex === TEXT_SIZES.length - 1}
          onClick={() => setSizeIndex(sizeIndex + 1)}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
