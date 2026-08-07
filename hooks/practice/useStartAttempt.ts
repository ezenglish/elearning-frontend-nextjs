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
      return { id: attemptId };
    } catch {
      setError("Không thể bắt đầu bài thi. Vui lòng thử lại.");
      setLoading(false);
    }
    // ponytail: no toast lib; add toast when react-hot-toast or sonner is available.
  };

  return { start, loading, error };
}