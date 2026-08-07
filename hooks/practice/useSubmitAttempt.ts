import { useState } from "react";
import { useRouter } from "next/navigation";
import { practiceTestService } from "@/services/practice-test.service";
import { STUDENT_ROUTES } from "@/constants/routes";

export function useSubmitAttempt() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const submit = async (attemptId: string) => {
    setLoading(true);
    try {
      await practiceTestService.submitAttempt(attemptId);
      router.push(STUDENT_ROUTES.PRACTICE_REVIEW(attemptId));
    } catch {
      // ponytail: add toast on fail
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading };
}