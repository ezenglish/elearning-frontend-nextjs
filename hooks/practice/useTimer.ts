import { useEffect, useMemo, useState } from "react";

export function useTimer(minutes: number, onEnd?: () => void) {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    setSecondsLeft(minutes * 60);
  }, [minutes]);

  useEffect(() => {
    if (paused || secondsLeft <= 0) return;
    const id = window.setInterval(() => setSecondsLeft((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearInterval(id);
  }, [paused, secondsLeft]);

  useEffect(() => {
    if (secondsLeft === 0) onEnd?.();
  }, [onEnd, secondsLeft]);

  const formatted = useMemo(() => {
    const hours = Math.floor(secondsLeft / 3600);
    const minutes = Math.floor((secondsLeft % 3600) / 60);
    const seconds = secondsLeft % 60;
    return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
  }, [secondsLeft]);

  return { secondsLeft, formatted, paused, pause: () => setPaused(true), resume: () => setPaused(false) };
}