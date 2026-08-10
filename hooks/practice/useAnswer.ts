import { useState, useCallback } from "react";
import { practiceTestService } from "@/services/practice-test.service";

export function useAnswer(attemptId: string | null) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const selectAnswer = useCallback(
    (questionId: string, optionId: string) => {
      setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
      if (attemptId) {
        // ponytail: debouncing omitted for simplicity; optimistic UI applied.
        practiceTestService.saveAnswer(attemptId, {
          question_id: questionId,
          selected_option_id: optionId,
        }).catch(() => {
          // ponytail: rollback on fail could be added here
        });
      }
    },
    [attemptId],
  );

  return { answers, selectAnswer };
}
