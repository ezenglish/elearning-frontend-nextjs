import { useState, useCallback, useRef } from "react";
import { practiceTestService } from "@/services/practice-test.service";

export function useAnswer(attemptId: string | null, disabled = false) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const pendingAnswersRef = useRef<Promise<void>[]>([]);

  const selectAnswer = useCallback(
    (questionId: string, optionId: string) => {
      if (disabled) return; // Guard: do not set answer or fire PATCH if disabled (e.g. during submit)
      setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
      setSaveError(null); // Clear previous error on new answer
      if (attemptId) {
        // Track pending answer save - do NOT catch here, let error propagate
        const savePromise = practiceTestService.saveAnswer(attemptId, {
          question_id: questionId,
          selected_option_id: optionId,
        });
        pendingAnswersRef.current.push(savePromise);
        // Clean up completed promises to avoid memory leak
        savePromise
          .catch(() => {}) // Prevent unhandled rejection warning
          .finally(() => {
            const idx = pendingAnswersRef.current.indexOf(savePromise);
            if (idx !== -1) pendingAnswersRef.current.splice(idx, 1);
          });
      }
    },
    [attemptId, disabled],
  );

  /** Fill in answers saved earlier. Anything chosen on this screen wins. */
  const restoreAnswers = useCallback((saved: Record<string, string>) => {
    setAnswers((prev) => ({ ...saved, ...prev }));
  }, []);

  // Wait for all pending answer saves. Throws if any save failed.
  const waitForPendingAnswers = useCallback(async (): Promise<void> => {
    const pending = [...pendingAnswersRef.current];
    if (pending.length === 0) return;

    const results = await Promise.allSettled(pending);
    const failed = results.find((r) => r.status === "rejected");
    if (failed) {
      const errorMsg = "Không thể lưu câu trả lời. Vui lòng thử lại.";
      setSaveError(errorMsg);
      throw new Error(errorMsg);
    }
  }, []);

  const clearSaveError = useCallback(() => {
    setSaveError(null);
  }, []);

  return { answers, selectAnswer, restoreAnswers, waitForPendingAnswers, saveError, clearSaveError };
}
