import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { STUDENT_ROUTES } from "@/constants/routes";
import { getApiErrorMessage } from "@/lib/api-error";
import { practiceTestService } from "@/services/practice-test.service";
import type { AttemptState } from "@/types/practice";

export type RoomMode = "mock" | "practice";

const practiceTimeKey = (attemptId: string) => `practice-time:${attemptId}`;
export const forgetPracticeTime = (attemptId: string) => localStorage.removeItem(practiceTimeKey(attemptId));

/**
 * Loads one attempt and runs its clock. The server owns the attempt: its
 * questions, its saved answers and, for exams, the time left. Reloading or
 * coming back later therefore loses nothing.
 */
export function useAttemptRoom({
  bookId,
  testId,
  attemptId,
  mode,
  onLoaded,
}: {
  bookId: string;
  testId: string;
  attemptId: string;
  mode: RoomMode;
  /** Must be stable. Called once, with the state the server has. */
  onLoaded: (state: AttemptState) => void;
}) {
  const router = useRouter();
  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [error, setError] = useState<string | null>(null);
  // When an exam ends. The countdown only starts once this is known.
  const [deadline, setDeadline] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  // Practice has no time limit: count the time spent, and keep it across visits.
  const [timeSpent, setTimeSpent] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let retry = 0;
    const load = () =>
      practiceTestService
        .getAttempt(attemptId)
        .then((state) => {
          if (cancelled) return;
          if (state.status === "completed" || state.status === "auto_submitted") {
            router.replace(STUDENT_ROUTES.PRACTICE_MOCK_RESULT(bookId, testId, attemptId));
            return;
          }
          if (state.status !== "in_progress") {
            setError("Bài này đã được bỏ. Hãy quay lại danh sách đề để bắt đầu bài mới.");
            return;
          }
          // Only exams run against the clock: open every attempt in its own room.
          const ownMode: RoomMode = state.mode === "exam" ? "mock" : "practice";
          if (ownMode !== mode) {
            const route = ownMode === "mock" ? STUDENT_ROUTES.PRACTICE_MOCK_SESSION : STUDENT_ROUTES.PRACTICE_SESSION;
            router.replace(route(bookId, testId, attemptId));
            return;
          }
          onLoaded(state);
          setAttempt(state);
          if (mode === "mock") {
            setTimeLeft(state.remaining_seconds);
            setDeadline(Date.now() + state.remaining_seconds * 1000);
          }
        })
        .catch((err) => {
          if (cancelled) return;
          // Retry network and server errors; a 4xx answer will not change.
          const status = err?.response?.status;
          if (status >= 400 && status < 500) {
            setError(getApiErrorMessage(err, "Không mở được bài làm này."));
          } else {
            retry = window.setTimeout(load, 3000);
          }
        });
    load();
    return () => {
      cancelled = true;
      window.clearTimeout(retry);
    };
  }, [attemptId, bookId, mode, onLoaded, router, testId]);

  useEffect(() => {
    if (mode !== "practice" || !attempt) return;
    const key = practiceTimeKey(attemptId);
    let seconds = Number(localStorage.getItem(key)) || 0;
    const timer = setInterval(() => {
      // A tab left open in the background is not study time.
      if (document.hidden) return;
      seconds += 1;
      localStorage.setItem(key, String(seconds));
      setTimeSpent(seconds);
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt, attemptId, mode]);

  useEffect(() => {
    if (deadline === null) return;
    // From the clock, not by counting ticks: browsers slow timers down in background tabs.
    const timer = setInterval(() => {
      setTimeLeft(Math.max(0, Math.round((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  return { attempt, error, deadline, timeLeft, timeSpent };
}
