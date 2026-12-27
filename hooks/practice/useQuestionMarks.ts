import { useCallback, useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { reviewService } from "@/services/review.service";
import type { TestMarks } from "@/types/review";

/** The student's saved questions and notes on one test. */
export function useQuestionMarks(testId: string, enabled = true) {
  const [marks, setMarks] = useState<TestMarks | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    reviewService
      .getTestMarks(testId)
      .then((data) => !cancelled && setMarks(data))
      .catch(
        (err) =>
          !cancelled && notify.error(getApiErrorMessage(err, "Không tải được câu đã lưu và ghi chú."))
      );
    return () => {
      cancelled = true;
    };
  }, [enabled, testId]);

  const setBookmark = useCallback(async (questionId: string, saved: boolean) => {
    const apply = (value: boolean) =>
      setMarks(
        (prev) =>
          prev && {
            ...prev,
            bookmarks: value
              ? [...new Set([...prev.bookmarks, questionId])]
              : prev.bookmarks.filter((id) => id !== questionId),
          }
      );
    apply(saved);
    try {
      await reviewService.setBookmark(questionId, saved);
    } catch (err) {
      apply(!saved);
      notify.error(getApiErrorMessage(err, "Chưa lưu được. Vui lòng thử lại."));
    }
  }, []);

  /** Rejects when saving fails, so the note box can keep the text and say so. */
  const saveNote = useCallback(async (questionId: string, content: string) => {
    await reviewService.saveQuestionNote(questionId, content);
    setMarks((prev) => prev && { ...prev, notes: { ...prev.notes, [questionId]: content.trim() } });
  }, []);

  return { marks, setBookmark, saveNote };
}
