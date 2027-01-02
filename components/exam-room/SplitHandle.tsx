"use client";

import { GripVertical } from "lucide-react";

/** Narrowest either side may get, in percent of the width. */
const MIN = 25;
const clamp = (percent: number) => Math.min(100 - MIN, Math.max(MIN, percent));

/** The bar between the text and the questions. Drag it, or use the arrow keys; double-click for half and half. */
export function SplitHandle({ value, onChange }: { value: number; onChange: (leftPercent: number) => void }) {
  return (
    <div
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label="Kéo để chỉnh độ rộng hai cột"
      aria-valuemin={MIN}
      aria-valuemax={100 - MIN}
      aria-valuenow={Math.round(value)}
      title="Kéo để chỉnh độ rộng, bấm đúp để chia đôi"
      onPointerDown={(event) => {
        if (event.button === 0) event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        const box = event.currentTarget.parentElement?.getBoundingClientRect();
        if (!box || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        onChange(clamp(((event.clientX - box.left) / box.width) * 100));
      }}
      onPointerUp={(event) => event.currentTarget.blur()} // the arrow keys go back to changing question
      onDoubleClick={() => onChange(50)}
      onKeyDown={(event) => {
        const step = { ArrowLeft: -5, ArrowRight: 5 }[event.key];
        if (!step) return;
        event.preventDefault(); // the arrows also change question
        onChange(clamp(value + step));
      }}
      className="hidden w-2.5 shrink-0 cursor-col-resize touch-none select-none items-center justify-center bg-slate-200 text-slate-500 hover:bg-blue-300 active:bg-primary active:text-white md:flex"
    >
      <GripVertical className="h-4 w-4 shrink-0" aria-hidden="true" />
    </div>
  );
}
