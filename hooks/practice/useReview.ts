import { useState, useEffect } from "react";
import { practiceTestService } from "@/services/practice-test.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { PracticeReview } from "@/types/practice";

export function useReview(attemptId: string) {
  const [data, setData] = useState<PracticeReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    practiceTestService.getReview(attemptId)
      .then(setData)
      .catch((err) => setError(getApiErrorMessage(err, "Không thể tải kết quả bài thi.")))
      .finally(() => setLoading(false));
  }, [attemptId]);

  return { data, loading, error };
}