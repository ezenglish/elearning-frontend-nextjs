import { useCallback, useRef, useState } from "react";
import { practiceTestService } from "@/services/practice-test.service";

const SAVE_ERROR = "Chưa lưu được câu trả lời gần nhất. Hệ thống sẽ gửi lại khi bạn nộp bài hoặc thoát.";

export function useAnswer(attemptId: string | null, disabled = false) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  // Answers the server has not confirmed yet, and the requests on their way.
  const unsavedRef = useRef(new Map<string, string>());
  const requestsRef = useRef(new Set<Promise<void>>());

  const save = useCallback(
    (questionId: string, optionId: string) => {
      if (!attemptId) return;
      unsavedRef.current.set(questionId, optionId);
      const request: Promise<void> = practiceTestService
        .saveAnswer(attemptId, { question_id: questionId, selected_option_id: optionId })
        .then(() => {
          // A newer choice for the same question is still waiting for its own reply.
          if (unsavedRef.current.get(questionId) === optionId) unsavedRef.current.delete(questionId);
          if (unsavedRef.current.size === 0) setSaveError(null);
        })
        .catch(() => setSaveError(SAVE_ERROR))
        .finally(() => requestsRef.current.delete(request));
      requestsRef.current.add(request);
    },
    [attemptId]
  );

  const selectAnswer = useCallback(
    (questionId: string, optionId: string) => {
      if (disabled) return;
      setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
      save(questionId, optionId);
    },
    [disabled, save]
  );

  /** Fill in answers saved earlier. Anything chosen on this screen wins. */
  const restoreAnswers = useCallback((saved: Record<string, string>) => {
    setAnswers((prev) => ({ ...saved, ...prev }));
  }, []);

  /** Waits for every save and sends failed ones once more. Throws if any is still missing. */
  const waitForPendingAnswers = useCallback(async () => {
    await Promise.all(requestsRef.current);
    if (unsavedRef.current.size === 0) return;
    for (const [questionId, optionId] of [...unsavedRef.current]) save(questionId, optionId);
    await Promise.all(requestsRef.current);
    if (unsavedRef.current.size > 0) throw new Error(SAVE_ERROR);
  }, [save]);

  return { answers, selectAnswer, restoreAnswers, waitForPendingAnswers, saveError };
}
