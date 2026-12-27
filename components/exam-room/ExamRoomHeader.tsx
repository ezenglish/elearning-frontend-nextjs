import { Clock, LogOut, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatClock } from "@/lib/exam-room";

const iconButton =
  "flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold hover:bg-white/15 focus-visible:outline-white disabled:opacity-50";

export function ExamRoomHeader({
  title,
  subtitle,
  answered,
  total,
  clock,
  onLeave,
  onSubmit,
  busy,
  mute,
}: {
  title: string;
  subtitle?: string;
  answered: number;
  total: number;
  /** `seconds` is null until the server has told how much time is left. */
  clock: { label: string; seconds: number | null; urgent?: boolean };
  onLeave: () => void;
  onSubmit: () => void;
  busy: boolean;
  /** Only while audio plays on its own, in the listening parts of an exam. */
  mute?: { muted: boolean; onToggle: () => void };
}) {
  return (
    <header className="z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-slate-900 px-3 py-2.5 text-white sm:px-6">
      <div className="hidden rounded-lg bg-white px-2 py-1 md:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/1.jpg" alt="Easy English" className="h-9 w-auto object-contain" />
      </div>
      <div className="min-w-0">
        <h1 className="text-sm font-semibold sm:text-base">{title}</h1>
        {subtitle && <p className="truncate text-sm text-slate-300">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        {mute && (
          <button
            type="button"
            aria-label={mute.muted ? "Bật âm thanh" : "Tắt âm thanh"}
            aria-pressed={mute.muted}
            onClick={mute.onToggle}
            className={iconButton}
          >
            {mute.muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        )}
        <span className="hidden text-sm tabular-nums sm:inline">
          Đã làm {answered}/{total}
        </span>
        <span
          role="timer"
          aria-label={clock.label}
          title={clock.label}
          className={`flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold tabular-nums ${
            clock.urgent ? "bg-red-600" : "bg-white/15"
          }`}
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
          {clock.seconds === null ? "--:--" : formatClock(clock.seconds)}
        </span>
        <button type="button" aria-label="Thoát" onClick={onLeave} disabled={busy} className={iconButton}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Thoát</span>
        </button>
        <Button onClick={onSubmit} disabled={busy}>
          Nộp bài
        </Button>
      </div>
    </header>
  );
}
