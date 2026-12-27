"use client";

import { safeHtml } from "@/lib/safe-html";
import { useParams, useSearchParams } from "next/navigation";
import { usePracticeSession } from "@/hooks/practice/usePracticeSession";
import { useAnswer } from "@/hooks/practice/useAnswer";
import { useQuestionNavigation } from "@/hooks/practice/useQuestionNavigation";
import { useSubmitAttempt } from "@/hooks/practice/useSubmitAttempt";
import { useTimer } from "@/hooks/practice/useTimer";
import { QuestionCard } from "./QuestionCard";
import { QuestionNav } from "./QuestionNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, ChevronLeft, ChevronRight, Clock, Send } from "lucide-react";

interface Props {
  mode: "mock" | "practice";
}

export function ExamSession({ mode }: Props) {
  const params = useParams();
  const searchParams = useSearchParams();
  const testId = params.testId as string;
  const attemptId = searchParams.get("attempt");

  const { test, parts, loading, error, refetch } = usePracticeSession(testId, attemptId);
  const { answers, selectAnswer } = useAnswer(attemptId);
  const nav = useQuestionNavigation(parts);
  const timer = useTimer(test?.durationMinutes ?? 0);
  const { submit, loading: submitting } = useSubmitAttempt();

  const handleSubmit = () => {
    if (attemptId) submit(attemptId);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="space-y-4 text-center">
          <Skeleton className="mx-auto h-8 w-48" />
          <Skeleton className="mx-auto h-4 w-64" />
        </div>
      </div>
    );
  }

  if (error || !test) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <p className="text-destructive">{error ?? "Không tìm thấy bài thi."}</p>
        <Button onClick={refetch}>Thử lại</Button>
      </div>
    );
  }

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = nav.questions.length;

  return (
    <div className="flex h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <h1 className="text-lg font-semibold">{test.title}</h1>
          <p className="text-sm text-muted-foreground">
            {mode === "mock" ? "Thi thử" : "Luyện tập"} · {answeredCount}/{totalQuestions} câu
          </p>
        </div>
        {mode === "mock" && (
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-1.5">
            <Clock className="h-4 w-4" />
            <span className="font-mono text-sm font-semibold">{timer.formatted}</span>
          </div>
        )}
        <Button size="sm" className="gap-1" onClick={handleSubmit} disabled={submitting || !attemptId}>
          <Send className="h-4 w-4" />
          {submitting ? "Đang nộp..." : "Nộp bài"}
        </Button>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6">
          {nav.currentGroup?.passage && (
            <Card className="mb-6">
              <CardContent className="prose prose-sm max-w-none pt-6">
                {nav.currentGroup.title && (
                  <h3 className="text-base font-semibold">{nav.currentGroup.title}</h3>
                )}
                <div {...safeHtml(nav.currentGroup.passage)} />
              </CardContent>
            </Card>
          )}

          {nav.currentQuestion && (
            <QuestionCard
              question={nav.currentQuestion}
              selectedOptionId={answers[nav.currentQuestion.id]}
              onSelectOption={selectAnswer}
            />
          )}

          <div className="mt-6 flex items-center justify-between">
            <Button variant="outline" onClick={nav.previous} disabled={nav.index === 0}>
              <ChevronLeft className="mr-1 h-4 w-4" />
              Trước
            </Button>
            <span className="text-sm text-muted-foreground">
              {nav.index + 1} / {totalQuestions}
            </span>
            <Button variant="outline" onClick={nav.next} disabled={nav.index >= totalQuestions - 1}>
              Sau
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </main>

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 overflow-y-auto border-l p-4 lg:block">
          <QuestionNav
            parts={parts}
            answers={answers}
            currentQuestionId={nav.currentQuestion?.id ?? null}
            onJump={nav.jump}
          />
        </aside>
      </div>
    </div>
  );
}