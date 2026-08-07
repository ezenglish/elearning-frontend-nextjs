import { useState } from "react";
import { useRouter } from "next/navigation";
import { practiceTestService } from "@/services/practice-test.service";
import { STUDENT_ROUTES } from "@/constants/routes";
import { AttemptMode } from "@/types/practice";

export function useStartAttempt() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async (bookId: string, testId: string, mode: AttemptMode) => {
    setLoading(true);
    setError(null);
    try {
      const { attemptId } = await practiceTestService.createAttempt({ testId, mode });
      const url =
        mode === "mock"
          ? STUDENT_ROUTES.PRACTICE_MOCK(bookId, testId, attemptId)
          : STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, attemptId);
      // ponytail: prefetch/cache omitted until React Query is wired; add getQuestions prefetch before push.
      router.push(url);
    } catch {
      setError("Không thể bắt đầu bài thi. Vui lòng thử lại.");
      setLoading(false);
    }
    // ponytail: no toast lib; add toast when react-hot-toast or sonner is available.
  };

  return { start, loading, error };
}