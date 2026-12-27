import { useState } from "react";
import { useRouter } from "next/navigation";
import { STUDENT_ROUTES } from "@/constants/routes";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { practiceTestService } from "@/services/practice-test.service";

interface OpenPayload {
  mode: "practice" | "retry_wrong";
  selectedParts?: number[];
  skillId?: string;
  questionLimit?: number;
}

/** Starts (or resumes) untimed work on a test and opens the practice room. */
export function useOpenAttempt() {
  const router = useRouter();
  const [opening, setOpening] = useState(false);

  const open = async (
    { bookId, testId }: { bookId: string; testId: string },
    payload: OpenPayload
  ) => {
    if (opening) return;
    setOpening(true);
    try {
      const { attemptId } = await practiceTestService.createAttempt({ testId, ...payload });
      router.push(STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, attemptId));
    } catch (err) {
      notify.error(getApiErrorMessage(err, "Chưa mở được bài luyện. Vui lòng thử lại."));
      setOpening(false);
    }
  };

  return { open, opening };
}
