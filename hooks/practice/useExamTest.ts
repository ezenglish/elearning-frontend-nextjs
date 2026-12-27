import { useState, useEffect } from "react";
import { examTestApi } from "@/services/exam-test.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { FullTestResponse, TestMetaResponse } from "@/types/exam-test";

export function useExamTest(
  testId: string,
  attemptId?: string | null,
  forceMode?: "exam" | "review" | "practice",
  metaOnly: boolean = false
) {
  const [meta, setMeta] = useState<TestMetaResponse | null>(null);
  const [fullTest, setFullTest] = useState<FullTestResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch meta 
        const metaData = await examTestApi.getTestMeta(testId);
        if (mounted) setMeta(metaData);

        if (!metaOnly) {
           // ponytail: forceMode is mandatory for full test fetches, avoid guessing review mode which can leak answers
           if (!forceMode) {
              console.error("forceMode is required when fetching full test");
           } else if (forceMode === "review" && attemptId) {
             const fullTestData = await examTestApi.getFullTestReviewMode(testId, attemptId);
             if (mounted) setFullTest(fullTestData);
           } else if (forceMode === "practice") {
             const fullTestData = await examTestApi.getFullTestPracticeMode(testId);
             if (mounted) setFullTest(fullTestData);
           } else if (forceMode === "exam") {
             const fullTestData = await examTestApi.getFullTestExamMode(testId);
             if (mounted) setFullTest(fullTestData);
           }
        }
      } catch (err: unknown) {
        if (mounted) {
          console.error("Failed to fetch test data", err);
          setError(getApiErrorMessage(err, "Đã xảy ra lỗi khi tải bài thi. Vui lòng thử lại."));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [testId, attemptId]);

  return { meta, fullTest, loading, error };
}