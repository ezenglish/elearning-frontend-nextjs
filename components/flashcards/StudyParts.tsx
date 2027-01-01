import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { TONES } from "@/constants/tones";

/** "Thẻ 12/50" next to a progress bar, shown above every way to study. */
export function StudyProgress({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-900">{label}</span>
      <Progress data-tone={TONES.words} value={value} aria-label={label} />
    </div>
  );
}

export const RATINGS = [
  { confidence: 1, label: "Quên", hint: "Chưa nhớ được", tone: "bg-red-100 text-red-700 hover:bg-red-200" },
  { confidence: 2, label: "Khó", hint: "Nhớ nhưng mất công", tone: "bg-amber-100 text-amber-800 hover:bg-amber-200" },
  { confidence: 3, label: "Tốt", hint: "Nhớ đúng", tone: "bg-primary-light text-primary-hover hover:bg-blue-100" },
  { confidence: 5, label: "Dễ", hint: "Nhớ ngay", tone: "bg-emerald-100 text-emerald-700 hover:bg-emerald-200" },
];

export function RatingButtons({
  onRate,
  disabled,
}: {
  onRate: (confidence: number) => void;
  disabled?: boolean;
}) {
  return (
    <div role="group" aria-labelledby="rating-title">
      <p id="rating-title" className="text-center font-semibold text-slate-900">
        Bạn nhớ từ này thế nào?
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {RATINGS.map(({ confidence, label, hint, tone }) => (
          <button
            key={confidence}
            type="button"
            disabled={disabled}
            onClick={() => onRate(confidence)}
            className={`focus-ring rounded-xl p-3 text-center transition-colors disabled:opacity-60 ${tone}`}
          >
            <span className="block font-semibold">{label}</span>
            <span className="block text-xs">{hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function StudyFinish({
  title,
  facts,
  children,
}: {
  title: string;
  facts: [label: string, value: ReactNode][];
  /** Buttons, main one first. */
  children: ReactNode;
}) {
  return (
    <section className="soft-card mx-auto flex max-w-[760px] flex-col items-center gap-5 px-5 py-10 text-center sm:px-8">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <Check className="h-8 w-8" aria-hidden="true" />
      </span>
      <h2 className="text-[1.5rem] font-bold leading-8 text-slate-900">{title}</h2>
      <dl className="flex flex-wrap justify-center gap-x-8 gap-y-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className="text-[1.25rem] font-bold leading-7 tabular-nums text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap">{children}</div>
    </section>
  );
}
