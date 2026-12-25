import { useState, useEffect, useCallback } from "react";
import { practiceTestService } from "@/services/practice-test.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { ExamBookWithTests } from "@/types/practice";

interface State {
  books: ExamBookWithTests[];
  loading: boolean;
  error: string | null;
}

export function useExamBooksWithTests() {
  const [state, setState] = useState<State>({
    books: [],
    loading: true,
    error: null,
  });

  const fetch = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const books = await practiceTestService.getBooksWithTests();
      setState({ books, loading: false, error: null });
    } catch (err) {
      setState({
        books: [],
        loading: false,
        error: getApiErrorMessage(err, "Không thể tải danh sách bộ đề."),
      });
    }
  }, []);

  useEffect(() => {
    fetch(); // eslint-disable-line react-hooks/set-state-in-effect -- async data fetch on mount
  }, [fetch]);

  return { ...state, refetch: fetch };
}
