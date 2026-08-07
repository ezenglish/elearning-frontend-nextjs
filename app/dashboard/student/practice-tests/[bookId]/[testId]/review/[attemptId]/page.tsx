"use client";

import { useState, useEffect, use } from "react";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { ExamHeader } from "@/components/exam-test/ExamHeader";
import { PartNavigation } from "@/components/exam-test/PartNavigation";
import { QuestionGroup } from "@/components/exam-test/QuestionGroup";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useReview } from "@/hooks/practice/useReview";

export default function ReviewSessionPage(props: {
  params: Promise<{ bookId: string; testId: string; attemptId: string }>;
}) {
  const params = use(props.params);
  const router = useRouter();
  
  // Use review mode which sends attemptId to backend for validation and full data (is_correct, explanation)
  const { meta, fullTest, loading, error } = useExamTest(params.testId, params.attemptId, "review");
  const [activePartNo, setActivePartNo] = useState<number>(1);
  
  // Get user's answers from the attempt
  const { data: attempt, loading: loadingAttempt, error: attemptError } = useReview(params.attemptId);

  useEffect(() => {
    if (meta?.parts && meta.parts.length > 0 && activePartNo === 1) {
      setActivePartNo(meta.parts[0].part_no);
    }
  }, [meta]);

  const isLoading = loading || loadingAttempt;
  const combinedError = error || attemptError;

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="space-y-4 text-center">
          <Skeleton className="mx-auto h-8 w-64 bg-gray-200" />
          <Skeleton className="mx-auto h-4 w-96 bg-gray-200" />
        </div>
      </div>
    );
  }

  if (combinedError || !meta || !fullTest || !attempt) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-4 bg-gray-50">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-500 font-medium">{combinedError ?? "Failed to load review data."}</p>
        <Button onClick={() => router.push(STUDENT_ROUTES.PRACTICE_BOOK(params.bookId))} variant="outline">
          Back to Tests
        </Button>
      </div>
    );
  }

  const activePart = fullTest.parts.find((p) => p.part_no === activePartNo) || fullTest.parts[0];
  
  // Convert attempt answers to Record format expected by UI components
  const userAnswers: Record<string, string> = {};
  if (attempt.answers) {
    Object.assign(userAnswers, attempt.answers);
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <ExamHeader 
        meta={meta} 
        mode="review" 
      />
      
      <div className="bg-white border-b px-4 py-2 flex items-center justify-between">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => router.push(STUDENT_ROUTES.PRACTICE_BOOK(params.bookId))}
          className="text-gray-600"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Tests
        </Button>
        <div className="text-sm font-medium">
          <span className="text-blue-600 mr-4">Score: {attempt.score || 0}</span>
          <span className="text-green-600 mr-4">Correct: {attempt.correctAnswers || 0}</span>
        </div>
      </div>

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
                mode="review"
                answers={userAnswers}
              />
            ))}
        </div>
      </main>
    </div>
  );
}