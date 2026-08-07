"use client";

import { useState, useEffect } from "react";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { ExamHeader } from "@/components/exam-test/ExamHeader";
import { PartNavigation } from "@/components/exam-test/PartNavigation";
import { QuestionGroup } from "@/components/exam-test/QuestionGroup";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAnswer } from "@/hooks/practice/useAnswer";
import { useSubmitAttempt } from "@/hooks/practice/useSubmitAttempt";
import { useRouter, useParams } from "next/navigation";
import { STUDENT_ROUTES } from "@/constants/routes";

interface MockTestClientProps {
  testId: string;
  attemptId: string;
  mode?: "mock" | "practice";
}

export function MockTestClient({ testId, attemptId, mode = "mock" }: MockTestClientProps) {
  // Always exam mode in this component
  const { meta, fullTest, loading, error } = useExamTest(testId, undefined, "exam");
  const [activePartNo, setActivePartNo] = useState<number>(1);
  const router = useRouter();
  const params = useParams();
  const bookId = params.bookId as string;

  // Answer management
  const { answers, selectAnswer } = useAnswer(attemptId);
  const { submit, loading: submitting } = useSubmitAttempt();

  useEffect(() => {
    if (meta?.parts && meta.parts.length > 0 && activePartNo === 1) {
      // Just ensure the first part is selected by default if available
      setActivePartNo(meta.parts[0].part_no);
    }
  }, [meta]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="space-y-4 text-center">
          <Skeleton className="mx-auto h-8 w-64 bg-gray-200" />
          <Skeleton className="mx-auto h-4 w-96 bg-gray-200" />
        </div>
      </div>
    );
  }

  if (error || !meta || !fullTest) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-4 bg-gray-50">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-500 font-medium">{error ?? "Failed to load test data."}</p>
        <Button onClick={() => window.location.reload()} variant="outline">Retry</Button>
      </div>
    );
  }

  const activePart = fullTest.parts.find((p) => p.part_no === activePartNo) || fullTest.parts[0];

  const handleSubmit = async () => {
    if (attemptId) {
      await submit(attemptId);
      router.push(STUDENT_ROUTES.PRACTICE_REVIEW(bookId, testId, attemptId));
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <ExamHeader meta={meta} mode={"exam"} />
      
      <PartNavigation 
        parts={meta.parts} 
        activePartNo={activePart.part_no} 
        onSelectPart={setActivePartNo} 
      />

      <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          {activePart && activePart.groups.map((group) => (
              <QuestionGroup
                key={group.group_id}
                group={group}
                mode={"exam"}
                answers={answers}
                onSelectOption={selectAnswer}
              />
            ))}

            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
              <Button 
                onClick={handleSubmit} 
                disabled={submitting || !attemptId}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-8"
              >
                {submitting ? "Submitting..." : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Exam
                  </>
                )}
              </Button>
            </div>
        </div>
      </main>
    </div>
  );
}