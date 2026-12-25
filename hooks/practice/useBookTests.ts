import { useState, useEffect, useCallback } from "react";
import { practiceTestService } from "@/services/practice-test.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { ExamTest } from "@/types/practice";

interface State {
  tests: ExamTest[];
  loading: boolean;
  error: string | null;
}

export function useBookTests(bookId: string | null) {
  const [state, setState] = useState<State>({
    tests: [],
    loading: true,
    error: null,
  });

  const fetch = useCallback(async () => {
    if (!bookId) {
      setState({ tests: [], loading: false, error: null });
      return;
    }
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const tests = await practiceTestService.getBookTests(bookId);
      setState({ tests, loading: false, error: null });
    } catch (err) {
      setState({
        tests: [],
        loading: false,
        error: getApiErrorMessage(err, "Không thể tải danh sách bài test."),
      });
    }
  }, [bookId]);

  useEffect(() => {
    fetch(); // eslint-disable-line react-hooks/set-state-in-effect -- async data fetch on mount
  }, [fetch]);

  return { ...state, refetch: fetch };
}