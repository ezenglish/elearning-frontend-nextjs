"use client";

import { useState, use, useMemo, useRef, useCallback, useEffect } from "react";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { TestHeader } from "@/components/exam-test/TestHeader";
import { QuestionNavigatorDrawer } from "@/components/exam-test/QuestionNavigatorDrawer";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useReview } from "@/hooks/practice/useReview";

export default function ReviewSessionPage(props: {
  params: Promise<{ bookId: string; testId: string; attemptId: string }>;
}) {
  const params = use(props.params);
  const router = useRouter();
    const { meta, fullTest, loading, error } = useExamTest(params.testId, params.attemptId, "review");
  const { data: attempt, loading: loadingAttempt, error: attemptError } = useReview(params.attemptId);
  const [isNavigatorOpen, setIsNavigatorOpen] = useState(false);
  const [activeGroupIndex, setActiveGroupIndex] = useState(0);
  
  // Split ratio: percentage of container width for the RIGHT panel (default 50%)
  const [rightPanelPercent, setRightPanelPercent] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // State for transcript visibility (persists across questions)
  const [showTranscript, setShowTranscript] = useState(false);

  const isLoading = loading || loadingAttempt;
  const combinedError = error || attemptError;

  // Handle drag for resizable panel
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

    const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    const containerRect = containerRef.current.getBoundingClientRect();
    const newPercent = ((containerRect.right - e.clientX) / containerRect.width) * 100;
    // Clamp between 15% and 85%
    setRightPanelPercent(Math.max(15, Math.min(85, newPercent)));
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Add/remove event listeners for drag
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const allGroups = useMemo(() => {
    if (!fullTest) return [];
    return fullTest.parts.flatMap((part) => part.groups.map((group) => ({ ...group, partNo: part.part_no })));
  }, [fullTest]);

  const questionNumberMap = useMemo(() => {
    const map: Record<string, number> = {};
    let counter = 1;
    fullTest?.parts.forEach((part) => {
      part.groups.forEach((group) => {
        group.questions.forEach((q) => { map[q.question_id] = counter++; });
      });
    });
    return map;
  }, [fullTest]);

  const activeGroup = allGroups[activeGroupIndex];
  const userAnswers: Record<string, string> = {};
  if (attempt?.answers) Object.assign(userAnswers, attempt.answers);

  const stats = useMemo(() => {
    if (!fullTest) return { correct: 0, wrong: 0, unanswered: 0 };
    let correct = 0, wrong = 0, unanswered = 0;
    fullTest.parts.forEach((part) => {
      part.groups.forEach((group) => {
        group.questions.forEach((q) => {
          const userAnswer = userAnswers[q.question_id];
          if (!userAnswer) unanswered++;
          else {
            const correctOption = q.options.find((o) => o.is_correct);
            if (userAnswer === correctOption?.option_id) correct++; else wrong++;
          }
        });
      });
    });
    return { correct, wrong, unanswered };
  }, [fullTest, userAnswers]);

  const handleQuestionClick = (questionId: string) => {
    const idx = allGroups.findIndex((g) => g.questions.some((q) => q.question_id === questionId));
    if (idx !== -1) setActiveGroupIndex(idx);
  };

  if (isLoading) return <LoadingSkeleton />;
  if (combinedError || !meta || !fullTest || !attempt) return <ErrorState error={combinedError} onBack={() => router.push(STUDENT_ROUTES.PRACTICE_BOOK(params.bookId))} />;

  return (
    <div className="flex h-dvh flex-col bg-slate-100">
            <TestHeader meta={meta} mode="review" onOpenNavigator={() => setIsNavigatorOpen(true)} correctCount={stats.correct} wrongCount={stats.wrong} unansweredCount={stats.unanswered} backRoute={STUDENT_ROUTES.PRACTICE_HOME} currentQuestion={activeGroup ? questionNumberMap[activeGroup.questions[0]?.question_id] : undefined} />
      <div ref={containerRef} className="flex flex-1 flex-col overflow-y-auto md:flex-row md:overflow-hidden">
                <div style={{ "--pane": `${100 - rightPanelPercent}%` } as React.CSSProperties} className="shrink-0 p-4 md:w-[var(--pane)] md:overflow-y-auto md:p-6">{activeGroup && <QuestionContextSection group={activeGroup} currentPartNo={activeGroup.partNo} showTranscript={showTranscript} onToggleTranscript={() => setShowTranscript(!showTranscript)} />}</div>
        {/* Resize Handle */}
        <div 
          className={`hidden w-1.5 cursor-col-resize items-center md:flex bg-slate-200 hover:bg-blue-400 justify-center transition-colors ${isDragging ? 'bg-blue-500' : ''}`}
          onMouseDown={handleMouseDown}
        >
          <GripVertical className="w-3 h-3 text-slate-500" />
        </div>
        <QuestionPanel widthPercent={rightPanelPercent} activeGroup={activeGroup} questionNumberMap={questionNumberMap} userAnswers={userAnswers} activeGroupIndex={activeGroupIndex} totalGroups={allGroups.length} onPrevious={() => setActiveGroupIndex(i => Math.max(0, i - 1))} onNext={() => setActiveGroupIndex(i => Math.min(allGroups.length - 1, i + 1))} />
      </div>
      <QuestionNavigatorDrawer isOpen={isNavigatorOpen} onClose={() => setIsNavigatorOpen(false)} parts={fullTest.parts} currentQuestionId={activeGroup?.questions[0]?.question_id} userAnswers={userAnswers} onQuestionClick={handleQuestionClick} mode="review" />
    </div>
  );
}

function LoadingSkeleton() {
  return <div className="flex h-screen items-center justify-center bg-gray-100"><div className="space-y-4 text-center"><Skeleton className="mx-auto h-8 w-64" /><Skeleton className="mx-auto h-4 w-96" /></div></div>;
}

function ErrorState({ error, onBack }: { error: string | null; onBack: () => void }) {
  return <div className="flex h-screen flex-col items-center justify-center gap-4 bg-gray-100"><AlertCircle className="h-12 w-12 text-red-500" /><p className="text-red-500 font-medium">{error ?? "Không thể tải bài làm."}</p><Button onClick={onBack} variant="outline">Quay lại</Button></div>;
}

function QuestionContextSection({ group, currentPartNo, showTranscript, onToggleTranscript }: { group: any; currentPartNo: number; showTranscript: boolean; onToggleTranscript: () => void }) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-4"><span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">Part {currentPartNo}</span></div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {(group.title || group.instructions) && (
          <div className="bg-slate-50 border-b border-gray-200 p-4">
            {group.title && <h3 className="font-semibold text-gray-800">{group.title}</h3>}
            {group.instructions && <p className="text-gray-600 text-sm mt-1">{group.instructions}</p>}
          </div>
        )}
        <div className="p-5 space-y-6">
          {group.audio_url && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-3"><audio controls className="w-full h-10"><source src={group.audio_url} type="audio/mpeg" /></audio></div>
              {group.transcript && (
                <div className="border border-blue-100 rounded-lg overflow-hidden">
                  <button
                    onClick={onToggleTranscript}
                    className="w-full p-3 bg-blue-50/50 hover:bg-blue-100 transition-colors text-blue-700 font-medium text-sm text-left flex items-center justify-between"
                  >
                    <span>Lời thoại</span>
                    <span className="text-xs">{showTranscript ? 'Ẩn' : 'Hiện'}</span>
                  </button>
                  {showTranscript && (
                    <div className="p-4 text-sm text-gray-700 whitespace-pre-wrap bg-white border-t border-blue-100" dangerouslySetInnerHTML={{ __html: group.transcript }} />
                  )}
                </div>
              )}
            </div>
          )}
          {group.image_url && <div className="rounded-lg border border-gray-200 p-2 bg-gray-50 flex justify-center"><img src={group.image_url} alt="Hình minh họa cho câu hỏi" className="max-w-full rounded-md object-contain max-h-[400px]" /></div>}
          {(group.passage_title || group.passage_text) && (
            <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
              {group.passage_title && <div className="bg-gray-50 px-4 py-3 border-b border-gray-200"><h4 className="font-semibold text-gray-800">{group.passage_title}</h4></div>}
              {group.passage_text && <div className="p-5 max-w-none whitespace-pre-line leading-relaxed text-slate-900" dangerouslySetInnerHTML={{ __html: group.passage_text }} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function QuestionPanel({ widthPercent, activeGroup, questionNumberMap, userAnswers, activeGroupIndex, totalGroups, onPrevious, onNext }: any) {
  return (
    <div style={{ "--pane": `${widthPercent}%` } as React.CSSProperties} className="flex shrink-0 flex-col border-border bg-white md:w-[var(--pane)] md:overflow-hidden md:border-l">
      <div className="px-5 py-4 border-b border-gray-200 bg-gray-50">
        <h3 className="font-semibold text-gray-900">Câu hỏi</h3>
        {activeGroup && <p className="text-sm text-gray-500 mt-1">{activeGroup.questions.length} câu hỏi</p>}
      </div>
      <div className="flex-1 p-4 md:overflow-y-auto md:p-5">
        {activeGroup && activeGroup.questions.map((question: any) => <QuestionCard key={question.question_id} question={question} questionNumberMap={questionNumberMap} userAnswers={userAnswers} />)}
      </div>
      <div className="sticky bottom-0 px-4 py-3 border-t border-border bg-white flex items-center justify-between">
        <Button variant="outline" onClick={onPrevious} disabled={activeGroupIndex === 0} className="flex items-center gap-2"><ChevronLeft className="h-4 w-4" />Trước</Button>
        <span className="text-sm text-gray-500">{activeGroupIndex + 1} / {totalGroups}</span>
        <Button variant="outline" onClick={onNext} disabled={activeGroupIndex === totalGroups - 1} className="flex items-center gap-2">Tiếp<ChevronRight className="h-4 w-4" /></Button>
      </div>
    </div>
  );
}

function QuestionCard({ question, questionNumberMap, userAnswers }: any) {
  const userAnswer = userAnswers[question.question_id];
  const correctOption = question.options.find((o: any) => o.is_correct);
  const isCorrect = userAnswer && userAnswer === correctOption?.option_id;
  const isAnswered = !!userAnswer;

  return (
    <div className="bg-white border rounded-xl p-5 shadow-sm mb-4">
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-gray-500">Câu {questionNumberMap[question.question_id]}</span>
        {!isAnswered ? <span className="px-2 py-0.5 rounded text-xs font-semibold text-gray-500 bg-gray-100">Chưa trả lời</span> : isCorrect ? <span className="px-2 py-0.5 rounded text-xs font-semibold text-green-600 bg-green-50 border border-green-200">Đúng</span> : <span className="px-2 py-0.5 rounded text-xs font-semibold text-red-600 bg-red-50 border border-red-200">Sai</span>}
      </div>
      {question.question_text && <p className="text-base text-gray-900 font-normal mb-4 leading-snug">{question.question_text}</p>}
      <div className="space-y-2">
        {question.options.map((option: any, idx: number) => {
          const letter = String.fromCharCode(65 + idx);
          const isSelected = userAnswer === option.option_id;
          const isCorrectOpt = option.is_correct;
          let optClass = "border p-3 rounded-lg flex items-center gap-3 ";
          if (isCorrectOpt) optClass += "border-green-500 bg-green-50/50 text-green-900";
          else if (isSelected && !isCorrectOpt) optClass += "border-red-500 bg-red-50/50 text-red-900";
          else optClass += "border-gray-200 text-gray-700 bg-white ";
          return (
            <div key={option.option_id} className={optClass}>
              <span className="font-semibold text-gray-900">({letter})</span>
              <span className="flex-1 text-slate-900">{option.option_text}</span>
              {isCorrectOpt && <span className="text-sm font-semibold text-emerald-800">Đáp án đúng</span>}
              {isSelected && !isCorrectOpt && <span className="text-sm font-semibold text-red-700">Bạn chọn</span>}
            </div>
          );
        })}
      </div>
      {question.explanation && <details className="mt-4 pt-4 border-t border-gray-100"><summary className="cursor-pointer text-sm font-medium text-primary-hover">Giải thích chi tiết</summary><div className="mt-3 p-4 bg-primary-light border border-blue-100 rounded-lg text-sm text-gray-800 font-normal leading-relaxed" dangerouslySetInnerHTML={{ __html: question.explanation }} /></details>}
    </div>
  );
}