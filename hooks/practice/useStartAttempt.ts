import { useState } from "react";
import { useRouter } from "next/navigation";
import { practiceTestService } from "@/services/practice-test.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { STUDENT_ROUTES } from "@/constants/routes";
import { AttemptMode } from "@/types/practice";

export function useStartAttempt() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = async (bookId: string, testId: string, mode: AttemptMode, restartAttemptId?: string, selectedParts?: number[], durationMinutes?: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await practiceTestService.createAttempt({ testId, mode, restartAttemptId, selectedParts, durationMinutes });
      return {
        id: result.attemptId,
        resumed: result.resumed ?? false,
        mode: result.mode,
        startedAt: result.started_at,
        durationMinutes: result.durationMinutes,
      };
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, "Không thể bắt đầu bài thi. Vui lòng thử lại.");
      setError(message);
      setLoading(false);
      throw err;
    }
  };

  return { start, loading, error };
}