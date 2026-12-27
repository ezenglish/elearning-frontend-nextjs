import { useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { practiceTestService } from "@/services/practice-test.service";

export function useSubmitAttempt() {
  const [loading, setLoading] = useState(false);

  const submit = async (attemptId: string, timeSpentSeconds?: number) => {
    setLoading(true);
    try {
      await practiceTestService.submitAttempt(attemptId, timeSpentSeconds);
      return true;
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể nộp bài. Vui lòng thử lại.")
      );
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading };
}
