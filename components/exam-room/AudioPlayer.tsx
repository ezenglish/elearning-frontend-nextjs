"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Repeat, RotateCcw } from "lucide-react";
import { VolumeControl, useAudioVolume, useVolumeKeys } from "./VolumeControl";
import { useShortcuts } from "@/hooks/practice/useShortcuts";
import { useLocalState } from "@/hooks/useLocalState";
import { formatClock } from "@/lib/exam-room";

const SPEEDS = [0.75, 0.9, 1, 1.1, 1.25];

const toolButton =
  "inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-sm font-semibold text-slate-700 hover:border-primary";

/**
 * Audio for practice and review. Give it `key={src}` so each file starts fresh.
 * `shortcuts` lets the keyboard run it, for pages that show one player at a time.
 */
export function AudioPlayer({ src, shortcuts = false }: { src: string; shortcuts?: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [repeat, setRepeat] = useState(false);
  const [failed, setFailed] = useState(false);
  const [speed, setSpeed] = useLocalState("audio-speed", 1);

  useAudioVolume(audioRef);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  };

  const seek = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, seconds);
    setTime(audio.currentTime);
  };

  const skip = (seconds: number) => seek((audioRef.current?.currentTime ?? 0) + seconds);
  useShortcuts(shortcuts && !failed, {
    space: toggle,
    r: () => setRepeat(!repeat),
    a: () => skip(-3),
    d: () => skip(3),
    ...useVolumeKeys(),
  });

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        loop={repeat}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          event.currentTarget.playbackRate = speed;
          setDuration(event.currentTarget.duration);
          setFailed(false);
        }}
        onError={() => setFailed(true)}
      />
      {failed ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-sm text-red-800">
          Không phát được âm thanh.
          <button type="button" className={toolButton} onClick={() => audioRef.current?.load()}>
            Tải lại
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={playing ? "Tạm dừng" : "Phát âm thanh"}
              onClick={toggle}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white hover:bg-primary-hover"
            >
              {playing ? (
                <Pause className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Play className="ml-0.5 h-5 w-5" aria-hidden="true" />
              )}
            </button>
            <input
              type="range"
              aria-label="Vị trí đang phát"
              aria-valuetext={`${formatClock(time)} trên ${formatClock(duration)}`}
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(time, duration)}
              onChange={(event) => seek(Number(event.target.value))}
              className="h-11 min-w-0 flex-1 cursor-pointer accent-primary"
            />
            <span className="shrink-0 text-sm tabular-nums text-slate-600">
              {formatClock(time)} / {formatClock(duration)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={toolButton}
              onClick={() => skip(-5)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Lùi 5 giây
            </button>
            <button
              type="button"
              aria-pressed={repeat}
              className={`${toolButton} ${repeat ? "border-primary bg-primary-light text-primary-hover" : ""}`}
              onClick={() => setRepeat(!repeat)}
            >
              <Repeat className="h-4 w-4" aria-hidden="true" />
              Lặp lại
            </button>
            <VolumeControl />
            <label className="ml-auto flex items-center gap-2 text-sm text-slate-600">
              Tốc độ
              <select
                className="ui-field h-10 w-auto py-0"
                value={speed}
                onChange={(event) => {
                  setSpeed(Number(event.target.value));
                  event.target.blur(); // gives the keyboard back to the shortcuts
                }}
              >
                {SPEEDS.map((value) => (
                  <option key={value} value={value}>
                    {String(value).replace(".", ",")}x
                  </option>
                ))}
              </select>
            </label>
          </div>
        </>
      )}
    </div>
  );
}
