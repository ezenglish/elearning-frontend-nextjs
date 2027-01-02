"use client";

import { useEffect, type RefObject } from "react";
import { Volume1, Volume2, VolumeX } from "lucide-react";
import { useLocalState } from "@/hooks/useLocalState";

const FULL = { level: 1, muted: false };

/** One volume for every recording, kept in this browser. */
function useVolume() {
  const [saved, setVolume] = useLocalState("audio-volume", FULL);
  const level = Math.min(1, Math.max(0, Number(saved.level) || 0));
  const muted = saved.muted || level === 0;
  const shown = muted ? 0 : level;
  /** From 0 to 1; at 0 it remembers the last level for when the sound comes back. */
  const change = (to: number) => {
    const next = Math.round(Math.min(1, Math.max(0, to)) * 100) / 100;
    setVolume({ level: next || level, muted: next === 0 });
  };
  return { level, muted, shown, change, setVolume };
}

/** For the up and down keys. */
export function useVolumeKeys() {
  const { shown, change } = useVolume();
  return { up: () => change(shown + 0.1), down: () => change(shown - 0.1) };
}

/**
 * Plays the element at the chosen volume. `source` changes when another element takes
 * the place of this one.
 */
export function useAudioVolume(ref: RefObject<HTMLAudioElement | null>, source?: unknown) {
  const { level, muted } = useVolume();
  useEffect(() => {
    if (!ref.current) return;
    ref.current.volume = level;
    ref.current.muted = muted; // iPhones ignore `volume` but not this
  }, [ref, level, muted, source]);
}

export function VolumeControl({ dark = false }: { dark?: boolean }) {
  const { level, muted, shown, change, setVolume } = useVolume();
  const Icon = muted ? VolumeX : level < 0.5 ? Volume1 : Volume2;
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        aria-label={muted ? "Bật âm thanh" : "Tắt âm thanh"}
        aria-pressed={muted}
        onClick={() => setVolume({ level: level || 1, muted: !muted })}
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          dark ? "hover:bg-white/15 focus-visible:outline-white" : "text-slate-700 hover:bg-slate-100"
        }`}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </button>
      <input
        type="range"
        aria-label="Âm lượng"
        aria-valuetext={`${Math.round(shown * 100)}%`}
        min={0}
        max={1}
        step={0.05}
        value={shown}
        onChange={(event) => change(Number(event.target.value))}
        className={`h-10 w-20 cursor-pointer sm:w-24 ${dark ? "accent-white max-sm:hidden" : "accent-primary"}`}
      />
    </div>
  );
}
