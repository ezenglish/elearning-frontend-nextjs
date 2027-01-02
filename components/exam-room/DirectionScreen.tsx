"use client";

import { useEffect, useRef, useState } from "react";
import { Play, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudioVolume } from "./VolumeControl";
import { DIRECTIONS, formatClock } from "@/lib/exam-room";

/** Plays one of the recorded directions, as on the test day. Give it `key={no}`. */
export function DirectionScreen({ no, onDone }: { no: number; onDone: () => void }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  /** After a reload the browser may wait for a click before it plays anything. */
  const [blocked, setBlocked] = useState(false);
  const { title, text } = DIRECTIONS[no];
  useAudioVolume(audioRef);

  const play = () => {
    audioRef.current
      ?.play()
      .then(() => setBlocked(false))
      .catch((error: DOMException) => setBlocked(error.name === "NotAllowedError"));
  };
  useEffect(play, []);

  return (
    <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto bg-surface p-6 text-center">
      <p className="text-sm font-semibold text-slate-600">Directions</p>
      <h2 className="mt-1 text-3xl font-bold text-slate-900">{title}</h2>
      <p className="mt-3 max-w-lg text-lg text-slate-700">{text}</p>

      <div aria-hidden="true" className="mt-8 h-2 w-full max-w-sm overflow-hidden rounded-full bg-slate-200">
        <div className="h-full bg-primary" style={{ width: `${duration ? (time / duration) * 100 : 0}%` }} />
      </div>
      <p className="mt-1 text-sm tabular-nums text-slate-600">
        {formatClock(time)} / {formatClock(duration)}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {blocked && (
          <Button onClick={play}>
            <Play className="h-4 w-4" aria-hidden="true" />
            Phát hướng dẫn
          </Button>
        )}
        <Button variant="outline" onClick={onDone}>
          <SkipForward className="h-4 w-4" aria-hidden="true" />
          Bỏ qua hướng dẫn
        </Button>
      </div>
      <p className="mt-4 text-sm text-slate-600">Đồng hồ vẫn chạy trong lúc phát hướng dẫn.</p>

      <audio
        ref={audioRef}
        src={`/audio/directions/D${no}.mp3`}
        preload="auto"
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onEnded={onDone}
        onError={onDone} // never keep the student from the test
      />
    </div>
  );
}
