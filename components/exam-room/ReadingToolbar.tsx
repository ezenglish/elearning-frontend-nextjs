"use client";

import { Languages, Minus, Plus } from "lucide-react";
import { useLocalState } from "@/hooks/useLocalState";

const TEXT_SIZES = ["1rem", "1.125rem", "1.25rem", "1.375rem"];

/** Text size and translation choices, kept in this browser. */
export function useReadingPreferences() {
  const [size, setSize] = useLocalState("exam-text-size", 0);
  const [showVi, setShowVi] = useLocalState("exam-show-vi", false);
  const index = Math.min(Math.max(size, 0), TEXT_SIZES.length - 1);
  return {
    sizeIndex: index,
    setSizeIndex: setSize,
    showVi,
    setShowVi,
    /** Children read it as `text-[length:var(--exam-text)]`. */
    style: { "--exam-text": TEXT_SIZES[index] } as React.CSSProperties,
  };
}

const stepButton =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-slate-700 hover:border-primary disabled:opacity-40";

export function ReadingToolbar({
  preferences: { sizeIndex, setSizeIndex, showVi, setShowVi },
  canTranslate,
}: {
  preferences: ReturnType<typeof useReadingPreferences>;
  canTranslate: boolean;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-sm text-slate-600">
      {canTranslate && (
        <button
          type="button"
          aria-pressed={showVi}
          onClick={() => setShowVi(!showVi)}
          className={`inline-flex h-9 items-center gap-2 rounded-lg border px-3 font-semibold ${
            showVi ? "border-primary bg-primary-light text-primary-hover" : "border-border bg-surface text-slate-700"
          }`}
        >
          <Languages className="h-4 w-4" aria-hidden="true" />
          {showVi ? "Ẩn bản dịch" : "Hiện bản dịch"}
        </button>
      )}
      <div role="group" aria-label="Cỡ chữ" className="flex items-center gap-2">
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
