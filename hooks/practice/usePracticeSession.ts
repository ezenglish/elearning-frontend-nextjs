import { useCallback, useEffect, useMemo, useState } from "react";
import { practiceTestService } from "@/services/practice-test.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { ExamTest, PracticePart, PracticeQuestion } from "@/types/practice";

interface State {
  test: ExamTest | null;
  questions: PracticeQuestion[];
  loading: boolean;
  error: string | null;
}

function normalizeParts(questions: PracticeQuestion[]): PracticePart[] {
  const byPart = new Map<number, PracticeQuestion[]>();

  for (const question of questions) {
    const list = byPart.get(question.partNo) ?? [];
    list.push(question);
    byPart.set(question.partNo, list);
  }

  return [...byPart.entries()]
    .sort(([a], [b]) => a - b)
    .map(([partNo, partQuestions]) => {
      const groupsMap = new Map<string, PracticeQuestion[]>();

      for (const question of partQuestions) {
        const groupId = question.groupId ?? question.id;
        groupsMap.set(groupId, [...(groupsMap.get(groupId) ?? []), question]);
      }

      return {
        partNo,
        questions: partQuestions,
        groups: [...groupsMap.entries()].map(([id, groupQuestions]) => ({
          id,
          title: groupQuestions[0]?.groupTitle,
          passage: groupQuestions[0]?.passage,
          questions: groupQuestions,
        })),
      };
    });
}

export function usePracticeSession(testId: string, attemptId: string | null) {
  const [state, setState] = useState<State>({
    test: null,
    questions: [],
    loading: true,
    error: null,
  });

  const fetch = useCallback(async () => {
    if (!testId || !attemptId) {
      setState((prev) => ({ ...prev, loading: false, error: "Thiếu mã lượt làm bài." }));
      return;
    }

    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const [test, questions] = await Promise.all([
        practiceTestService.getTest(testId),
        practiceTestService.getQuestions(testId),
      ]);
      setState({ test, questions, loading: false, error: null });
    } catch (err) {
      setState({
        test: null,
        questions: [],
        loading: false,
        error: getApiErrorMessage(err, "Không thể tải bài làm. Vui lòng thử lại."),
      });
    }
  }, [testId, attemptId]);

  useEffect(() => {
    fetch(); // eslint-disable-line react-hooks/set-state-in-effect -- async data fetch on mount
  }, [fetch]);

  const parts = useMemo(() => normalizeParts(state.questions), [state.questions]);

  return { ...state, parts, attemptId, refetch: fetch };
}