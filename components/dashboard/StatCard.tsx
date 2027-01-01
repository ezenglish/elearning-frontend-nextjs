import type { LucideIcon } from "lucide-react";
import type { Tone } from "@/constants/tones";

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
}) {
  return (
    <div data-tone={tone} className="soft-card p-4 sm:p-6">
      {/* Above the icon, so that a long label keeps the full width. */}
      <p className="text-sm text-slate-600">{label}</p>
      <div className="mt-1 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-2xl font-bold text-slate-900 sm:text-[1.5rem] sm:leading-8">{value}</p>
          {hint ? <p className="mt-1 text-sm text-slate-600">{hint}</p> : null}
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-tone-soft text-tone sm:h-11 sm:w-11 sm:rounded-xl">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
