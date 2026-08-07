import { useState } from "react";
import { useRouter } from "next/navigation";
import { practiceTestService } from "@/services/practice-test.service";

export function useSubmitAttempt() {
  const [loading, setLoading] = useState(false);

  const submit = async (attemptId: string) => {
    setLoading(true);
    try {
      await practiceTestService.submitAttempt(attemptId);
    } catch {
      // ponytail: add toast on fail
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading };
}