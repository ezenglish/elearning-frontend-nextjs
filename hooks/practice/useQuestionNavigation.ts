import { useMemo, useState } from "react";
import { PracticePart } from "@/types/practice";

export function useQuestionNavigation(parts: PracticePart[]) {
  const questions = useMemo(() => parts.flatMap((part) => part.questions), [parts]);
  const [index, setIndex] = useState(0);

  const currentQuestion = questions[index] ?? null;
  const currentPart = parts.find((part) => part.partNo === currentQuestion?.partNo) ?? parts[0] ?? null;
  const currentGroup =
    currentPart?.groups.find((group) =>
      group.questions.some((question) => question.id === currentQuestion?.id),
    ) ?? null;

  return {
    index,
    questions,
    currentPart,
    currentGroup,
    currentQuestion,
    next: () => setIndex((value) => Math.min(value + 1, Math.max(questions.length - 1, 0))),
    previous: () => setIndex((value) => Math.max(value - 1, 0)),
    jump: (questionId: string) => {
      const nextIndex = questions.findIndex((question) => question.id === questionId);
      if (nextIndex >= 0) setIndex(nextIndex);
    },
  };
}