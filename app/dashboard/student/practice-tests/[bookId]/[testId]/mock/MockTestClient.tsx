"use client";

import { practiceTestService } from "@/services/practice-test.service";
import { useState, useEffect, useMemo, useRef } from "react";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Volume2, VolumeX, ChevronLeft, ChevronRight, Grid, Clock, LogOut, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLeaveGuard } from "@/hooks/useLeaveGuard";
import { useAnswer } from "@/hooks/practice/useAnswer";
import { useSubmitAttempt } from "@/hooks/practice/useSubmitAttempt";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { STUDENT_ROUTES } from "@/constants/routes";
import { getApiErrorMessage } from "@/lib/api-error";
import type { AttemptState } from "@/types/practice";

interface MockTestClientProps {
  testId: string;
  attemptId: string;
  mode?: "mock" | "practice";
}

const practiceTimeKey = (attemptId: string) => `practice-time:${attemptId}`;

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

const getInstruction = (partNo: number) => {
  switch (partNo) {
    case 1: return "Select the one statement that best describes what you see in the picture.";
    case 2: return "Select the best response to the question.";
    case 3: 
    case 4: return "Select the best response to each question.";
    case 5: return "Select the best answer to complete the sentence.";
    case 6: 
    case 7: return "";
    default: return "";
  }
};

export function MockTestClient({ testId, attemptId, mode = "mock" }: MockTestClientProps) {
    const { meta, fullTest, loading, error } = useExamTest(testId, undefined, mode === "practice" ? "practice" : "exam");
  const router = useRouter();
  const confirm = useConfirm();
  const params = useParams();
  const searchParams = useSearchParams();
  const bookId = params.bookId as string;

  // Optional starting part, from the practice intro page.
  const partParam = Number(searchParams.get("part"));

  const [isSubmittingExam, setIsSubmittingExam] = useState(false);
  const { submit, loading: submitting } = useSubmitAttempt();
  const isSubmitting = submitting || isSubmittingExam;
  const { answers, selectAnswer, restoreAnswers, waitForPendingAnswers, saveError, clearSaveError } = useAnswer(attemptId, isSubmitting);
  const submitGuardRef = useRef(false);

  const [timeLeft, setTimeLeft] = useState(7200);
  // Practice has no time limit: count the time spent, and keep it across visits.
  const [timeSpent, setTimeSpent] = useState(0);
  // When an exam ends. The countdown (and its auto-submit) only starts once this is known.
  const [deadline, setDeadline] = useState<number | null>(null);
  const timerReady = deadline !== null;
  const [showLeave, setShowLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const releaseGuard = useLeaveGuard(timerReady, () => setShowLeave(true));
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [activeGroupIndex, setActiveGroupIndex] = useState(0);
  const [showQuestionPanel, setShowQuestionPanel] = useState(false);
  const [showScript, setShowScript] = useState(false);

  useEffect(() => {
    setShowScript(false);
  }, [activeGroupIndex]);

  // The server owns the attempt: its parts, its saved answers and, for exams, the
  // time left. Reloading or coming back later therefore loses nothing.
  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [attemptError, setAttemptError] = useState<string | null>(null);
  useEffect(() => {
    if (!attemptId) return;
    let cancelled = false;
    let retry = 0;
    const load = () =>
      practiceTestService
        .getAttempt(attemptId)
        .then((state) => {
          if (cancelled) return;
          if (state.status === "completed" || state.status === "auto_submitted") {
            router.replace(STUDENT_ROUTES.PRACTICE_MOCK_RESULT(bookId, testId, attemptId));
            return;
          }
          if (state.status !== "in_progress") {
            setAttemptError("Bài này đã được bỏ. Hãy quay lại danh sách đề để bắt đầu bài mới.");
            return;
          }
          restoreAnswers(state.answers);
          setAttempt(state);
          if (mode !== "practice") {
            setTimeLeft(state.remaining_seconds);
            setDeadline(Date.now() + state.remaining_seconds * 1000);
          }
        })
        .catch((err) => {
          if (cancelled) return;
          // Retry network and server errors; a 4xx answer will not change.
          const status = err?.response?.status;
          if (status >= 400 && status < 500) {
            setAttemptError(getApiErrorMessage(err, "Không mở được bài làm này."));
          } else {
            retry = window.setTimeout(load, 3000);
          }
        });
    load();
    return () => {
      cancelled = true;
      window.clearTimeout(retry);
    };
  }, [attemptId, bookId, mode, restoreAnswers, router, testId]);

  useEffect(() => {
    if (mode !== "practice" || !attempt) return;
    const key = practiceTimeKey(attemptId);
    let seconds = Number(localStorage.getItem(key)) || 0;
    const timer = setInterval(() => {
      seconds += 1;
      localStorage.setItem(key, String(seconds));
      setTimeSpent(seconds);
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt, attemptId, mode]);

  useEffect(() => {
    if (deadline === null) return;
    // From the clock, not by counting ticks: browsers slow timers down in background tabs.
    const timer = setInterval(() => {
      setTimeLeft(Math.max(0, Math.round((deadline - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  const allSelectedParts = useMemo(
    () => fullTest?.parts.filter((p) => attempt?.selected_parts.includes(p.part_no)) ?? [],
    [fullTest, attempt]
  );

  // Tất cả groups của tất cả parts đã chọn (để navigation)
  const allGroups = useMemo(() => {
    return allSelectedParts.flatMap(part => 
      part.groups.map(group => ({ ...group, part_no: part.part_no }))
    );
  }, [allSelectedParts]);

  // Once both the test and the attempt are here, go to the chosen part, or to where the student stopped.
  const positionedRef = useRef(false);
  useEffect(() => {
    if (positionedRef.current || !attempt || allGroups.length === 0) return;
    positionedRef.current = true;
    const partIndex = allGroups.findIndex((g) => g.part_no === partParam);
    const last = allGroups.findLastIndex((g) => g.questions.some((q) => attempt.answers[q.question_id]));
    const lastDone = last >= 0 && allGroups[last].questions.every((q) => attempt.answers[q.question_id]);
    const index = partIndex >= 0 ? partIndex : last + (lastDone ? 1 : 0);
    setActiveGroupIndex(Math.min(Math.max(index, 0), allGroups.length - 1));
  }, [allGroups, attempt, partParam]);

  const allQuestions = useMemo(() => {
    return fullTest?.parts.flatMap(p => p.groups.flatMap(g => g.questions)) || [];
  }, [fullTest]);

  const getQuestionNumber = (qId: string) => {
    const idx = allQuestions.findIndex(q => q.question_id === qId);
    return idx >= 0 ? idx + 1 : 0;
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  useEffect(() => {
    if (mode === "practice") return; // practice: no autoplay, user controls audio manually
    if (audioRef.current && allGroups[activeGroupIndex]?.audio_url) {
      audioRef.current.play().catch(e => console.log("Autoplay prevented:", e));
    }
  }, [activeGroupIndex, allGroups, mode]);

  const handleAudioEnded = () => {
    setTimeout(() => {
      if (activeGroupIndex < allGroups.length - 1) {
        setActiveGroupIndex(prev => prev + 1);
      }
    }, 2000);
  };

  const handleSubmit = async () => {
    if (submitting || submitGuardRef.current || isSubmittingExam) return;
    if (!attemptId) return;
    submitGuardRef.current = true;
    setIsSubmittingExam(true);
    setShowLeave(false);
    clearSaveError();
    try {
      // Wait for all pending answer PATCH requests before submitting
      // This will throw if any answer save failed
      await waitForPendingAnswers();
      const success = await submit(attemptId, mode === "practice" ? timeSpent : undefined);
      if (success) {
        localStorage.removeItem(practiceTimeKey(attemptId));
        await releaseGuard();
        router.replace(STUDENT_ROUTES.PRACTICE_MOCK_RESULT(bookId, testId, attemptId));
      } else {
        // Submit failed (e.g., network error or attempt already completed)
        // The submit button is re-enabled by submitting state in useSubmitAttempt
      }
    } catch {
      // Error is already set in saveError state by waitForPendingAnswers
      // Submit is NOT called - user can retry
    } finally {
      submitGuardRef.current = false;
      setIsSubmittingExam(false);
    }
  };

  const leaveExam = async () => {
    setLeaving(true);
    try {
      await waitForPendingAnswers();
    } catch {
      // saveError now shows in the dialog; leaving again goes ahead without that answer.
      setLeaving(false);
      return;
    }
    await releaseGuard();
    router.replace(STUDENT_ROUTES.PRACTICE_HOME);
  };

  // A manual submit asks first when questions are still blank; the timer never asks.
  const confirmSubmit = async () => {
    const total = allSelectedParts.reduce(
      (sum, part) => sum + part.groups.reduce((n, group) => n + group.questions.length, 0),
      0
    );
    const blank = total - Object.keys(answers).length;
    if (blank > 0) {
      const ok = await confirm({
        title: "Nộp bài ngay?",
        description: `Bạn còn ${blank} câu chưa trả lời. Sau khi nộp, bạn không thể sửa đáp án.`,
        confirmLabel: "Nộp bài",
        cancelLabel: "Làm tiếp",
        variant: "warning",
      });
      if (!ok) return;
    }
    handleSubmit();
  };

  // Exams only: timerReady stays false in practice, which has no time limit.
  useEffect(() => {
    if (timerReady && timeLeft === 0 && attemptId) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: trigger only on timeLeft change
  }, [timeLeft, timerReady]);

  if (loading || (!attempt && !attemptError && !error)) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="space-y-4 text-center">
          <Skeleton className="mx-auto h-8 w-64 bg-gray-200" />
          <Skeleton className="mx-auto h-4 w-96 bg-gray-200" />
        </div>
      </div>
    );
  }

  if (error || attemptError || !meta || !fullTest || allGroups.length === 0) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-500 font-medium">{attemptError ?? error ?? "Không thể tải dữ liệu bài thi hoặc chưa chọn phần nào."}</p>
        <div className="flex gap-2">
          <Button onClick={() => router.push(STUDENT_ROUTES.PRACTICE_HOME)}>Về danh sách đề</Button>
          <Button onClick={() => window.location.reload()} variant="outline">Thử lại</Button>
        </div>
      </div>
    );
  }

  const activeGroup = allGroups[activeGroupIndex] || allGroups[0];
  const groupQuestions = activeGroup?.questions || [];
  const startQ = groupQuestions.length > 0 ? getQuestionNumber(groupQuestions[0].question_id) : 0;
  const endQ = groupQuestions.length > 0 ? getQuestionNumber(groupQuestions[groupQuestions.length - 1].question_id) : 0;
  
  const sectionName = activeGroup?.part_no && activeGroup.part_no <= 4 ? "Listening" : "Reading";
  
  // Tính tổng câu hỏi dựa trên TẤT CẢ parts được chọn (parts param)
  const allSelectedQuestions = allSelectedParts.flatMap(p => p.groups.flatMap(g => g.questions));
  const totalQuestions = allSelectedQuestions.length;
  const answeredCount = Object.keys(answers).length;
  const instructionText = activeGroup?.part_no ? getInstruction(activeGroup.part_no) : "";

  return (
    <div className="flex h-dvh flex-col bg-white text-base">
      {/* Header */}
      <header className="z-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-slate-900 px-3 py-2.5 text-white sm:px-6">
        <div className="hidden rounded-lg bg-white px-2 py-1 md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/1.jpg" alt="Easy English" className="h-9 w-auto object-contain" />
        </div>
        <h1 className="text-sm font-semibold sm:text-base">
          {sectionName}, câu {startQ}
          {endQ !== startQ ? `-${endQ}` : ""}
          {/* Numbers follow the full test, so a total only fits when all parts are chosen. */}
          {allSelectedParts.length === 7 ? ` / ${totalQuestions}` : ""}
        </h1>
        <div className="flex items-center gap-2 sm:gap-3">
          {activeGroup?.part_no && activeGroup.part_no <= 4 && (
            <button
              type="button"
              aria-label={isMuted ? "Bật âm thanh" : "Tắt âm thanh"}
              aria-pressed={isMuted}
              onClick={() => setIsMuted(!isMuted)}
              className="flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/15 focus-visible:outline-white"
            >
              {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>
          )}
          <span className="hidden text-sm tabular-nums sm:inline">
            Đã làm {answeredCount}/{totalQuestions}
          </span>
          <span
            role="timer"
            aria-label={mode === "practice" ? "Thời gian đã làm" : "Thời gian còn lại"}
            title={mode === "practice" ? "Thời gian đã làm" : "Thời gian còn lại"}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold tabular-nums ${
              timerReady && timeLeft <= 300 ? "bg-red-600" : "bg-white/15"
            }`}
          >
            <Clock className="h-4 w-4" aria-hidden="true" />
            {mode === "practice" ? formatTime(timeSpent) : timerReady ? formatTime(timeLeft) : "--:--"}
          </span>
          {mode !== "practice" && (
            <button
              type="button"
              aria-label="Thoát bài thi"
              onClick={() => setShowLeave(true)}
              disabled={isSubmitting}
              className="flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-semibold hover:bg-white/15 focus-visible:outline-white sm:px-3"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Thoát</span>
            </button>
          )}
          <Button onClick={confirmSubmit} disabled={isSubmitting}>
            Nộp bài
          </Button>
        </div>
      </header>

      {/* Error Banner for failed answer saves */}
      {saveError && (
        <div role="alert" className="bg-red-700 text-white px-4 py-2 text-center text-sm font-medium">
          {saveError}
        </div>
      )}

      {/* Main Content: Split Pane */}
      <div className="flex flex-1 flex-col overflow-y-auto bg-slate-50 md:flex-row md:overflow-hidden">
        {/* Left Pane (Context) */}
        <div className="border-b border-border bg-white p-4 sm:p-6 md:w-1/2 md:overflow-y-auto md:border-b-0 md:border-r lg:p-8">
          {instructionText && (
            <h2 className="text-base font-medium text-gray-900 mb-6">
              {instructionText}
            </h2>
          )}
          {activeGroup?.title && (
            <h2 className="text-base font-bold text-gray-900 mb-6">
              {activeGroup.title}
            </h2>
          )}
          
          {activeGroup?.image_url && (
            <img src={activeGroup.image_url} alt="Hình minh họa cho câu hỏi" className="max-h-[45dvh] max-w-full md:max-h-none rounded-xl mb-6 object-contain" />
          )}
          
          {activeGroup?.passage_text && (
            <div 
              className={`max-w-none rounded-xl border border-border bg-white p-4 leading-relaxed text-slate-900 sm:p-6 ${
                /<[a-z]/i.test(activeGroup.passage_text) ? "" : "whitespace-pre-line"
              }`}
              dangerouslySetInnerHTML={{ __html: activeGroup.passage_text }}
            />
          )}

          {mode === "practice" && activeGroup?.part_no && activeGroup.part_no <= 4 && activeGroup?.audio_url && (
            <div className="mt-6 border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
              <div className="flex items-center gap-2 px-4 pt-4 pb-2 text-gray-700 font-medium text-sm">
                <Volume2 className="w-4 h-4 text-blue-500 flex-shrink-0" />
                Audio
              </div>
              <div className="px-4 pb-4">
                <audio
                  controls
                  src={activeGroup.audio_url}
                  className="w-full h-10 outline-none"
                  preload="metadata"
                />
              </div>
            </div>
          )}

          {mode === "practice" && activeGroup?.transcript && (
            <div className="mt-6 border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
              <button
                type="button"
                aria-expanded={showScript}
                onClick={() => setShowScript(!showScript)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left font-medium text-gray-800"
              >
                <span>Lời thoại</span>
                <span className="text-sm text-blue-600 font-semibold">{showScript ? "Ẩn" : "Hiện"}</span>
              </button>
              {showScript && (
                <div 
                  className="p-5 text-sm text-gray-700 whitespace-pre-wrap border-t border-gray-200 bg-white leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: activeGroup.transcript }}
                />
              )}
            </div>
          )}
        </div>

        {/* Right Pane (Questions) */}
        <div className="bg-slate-50 p-4 sm:p-6 md:w-1/2 md:overflow-y-auto lg:p-8">
          <div className="space-y-8">
            {groupQuestions.map(q => {
              const qNum = getQuestionNumber(q.question_id);
              const isSelected = answers[q.question_id];
              const hideQuestionText = activeGroup?.part_no === 1 || activeGroup?.part_no === 2;
              const correctOption = q.options.find(o => o.is_correct);
              const isAnswered = !!isSelected;
              const isCorrect = isAnswered && isSelected === correctOption?.option_id;
              
              return (
                <div key={q.question_id} className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium text-gray-900 leading-snug">
                      {qNum}. {!hideQuestionText && q.question_text ? q.question_text : ""}
                    </p>
                    {mode === "practice" && isAnswered && (
                      <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${
                        isCorrect ? "text-green-700 bg-green-100 border border-green-300" : "text-red-700 bg-red-100 border border-red-300"
                      }`}>
                        {isCorrect ? "Đúng" : "Sai"}
                      </span>
                    )}
                  </div>

                  {mode === "practice" && isAnswered && !isCorrect && correctOption && (
                    <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-900">
                      <span className="font-semibold">Đáp án đúng: </span>
                      <span>({correctOption.option_label || '?'}) {correctOption.option_text}</span>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {q.options.map((opt, index) => {
                      if (activeGroup?.part_no === 2 && index > 2) return null;

                      const hideText = activeGroup?.part_no === 1 || activeGroup?.part_no === 2;
                      const checked = isSelected === opt.option_id;
                      const label = opt.option_label || String.fromCharCode(65 + index);

                      let borderBgClass = checked ? 'border-primary bg-blue-50' : 'border-slate-300 bg-white hover:border-primary';
                      let textClass = checked ? 'text-gray-900' : 'text-gray-700';
                      if (mode === "practice" && isAnswered) {
                        if (opt.is_correct) {
                          borderBgClass = 'border-green-500 bg-green-50';
                          textClass = 'text-green-900 font-medium';
                        } else if (checked && !opt.is_correct) {
                          borderBgClass = 'border-red-500 bg-red-50';
                          textClass = 'text-red-900';
                        } else {
                          borderBgClass = 'border-border bg-white';
                        }
                      }

                      return (
                        <label 
                          key={opt.option_id} 
                          className={`flex items-center gap-3 min-h-12 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary has-[:focus-visible]:ring-offset-2 ${
                            isSubmitting ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                          } ${borderBgClass}`}
                        >
                          <div className={`w-[18px] h-[18px] rounded-full flex items-center justify-center flex-shrink-0 ${checked ? 'border-2 border-primary' : 'border border-gray-300'}`}>
                            {checked && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                          </div>
                          
                          <input 
                            type="radio" 
                            name={q.question_id}
                            className="sr-only"
                            checked={checked} 
                            disabled={isSubmitting}
                            onChange={() => selectAnswer(q.question_id, opt.option_id)}
                          />
                          <span className={`text-base ${textClass}`}>
                            {hideText ? `(${label})` : `(${label}) ${opt.option_text}`}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer - Show for practice mode OR for Reading section (Part 5-7) in mock mode */}
      {(mode === "practice" || (activeGroup?.part_no && activeGroup.part_no > 4)) && (
        <footer className="z-10 flex items-center justify-between gap-2 border-t border-border bg-white px-3 py-2.5 sm:px-6">
          <Button
            variant="outline"
            className="h-11"
            onClick={() => setActiveGroupIndex((prev) => Math.max(0, prev - 1))}
            disabled={activeGroupIndex === 0}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            Trước
          </Button>
          <Button
            variant="ghost"
            className="h-11"
            aria-expanded={showQuestionPanel}
            onClick={() => setShowQuestionPanel(!showQuestionPanel)}
          >
            <Grid className="h-4 w-4" aria-hidden="true" />
            Danh sách câu
          </Button>
          <Button
            variant="outline"
            className="h-11"
            onClick={() => setActiveGroupIndex((prev) => Math.min(allGroups.length - 1, prev + 1))}
            disabled={activeGroupIndex === allGroups.length - 1}
          >
            Sau
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </footer>
      )}

      {/* Question Navigation Panel */}
      {showQuestionPanel && (
        <div role="dialog" aria-modal="true" aria-label="Danh sách câu hỏi" className="fixed bottom-0 right-0 top-0 z-50 flex w-80 max-w-[90vw] flex-col border-l border-border bg-white shadow-2xl">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h3 className="font-semibold text-gray-800">Danh sách câu hỏi</h3>
            <button 
              type="button"
              autoFocus
              aria-label="Đóng danh sách câu hỏi"
              onClick={() => setShowQuestionPanel(false)}
              className="h-11 w-11 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {allSelectedParts.map((part) => {
              const partQuestions = part.groups.flatMap(g => g.questions);
              
              return (
                <div key={part.part_no} className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 pb-1 border-b border-gray-200">
                    Part {part.part_no} ({partQuestions.length} câu)
                  </h4>
                  <div className="grid grid-cols-5 gap-2">
                    {partQuestions.map((q) => {
                      const qNum = getQuestionNumber(q.question_id);
                      const isAnswered = !!answers[q.question_id];
                      const isCurrentQuestion = groupQuestions.some(gq => gq.question_id === q.question_id);
                      
                      return (
                        <button
                          key={q.question_id}
                          className={`
                            h-11 w-11 rounded-lg text-sm font-semibold transition-colors
                            ${isCurrentQuestion 
                              ? 'bg-primary text-white ring-2 ring-blue-300' 
                              : isAnswered 
                                ? 'bg-emerald-700 text-white hover:bg-emerald-800' 
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }
                          `}
                          onClick={() => {
                            const groupIdx = allGroups.findIndex(g => 
                              g.questions.some(gq => gq.question_id === q.question_id)
                            );
                            if (groupIdx !== -1) {
                              setActiveGroupIndex(groupIdx);
                              setShowQuestionPanel(false);
                            }
                          }}
                        >
                          {qNum}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center gap-4 text-xs text-gray-600">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-primary" />
                <span>Hiện tại</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-emerald-700" />
                <span>Đã trả lời</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-gray-100 border border-gray-300" />
                <span>Chưa trả lời</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Overlay when panel is open */}
      {showQuestionPanel && (
        <div 
          className="fixed inset-0 bg-black/20 z-40"
          onClick={() => setShowQuestionPanel(false)}
        />
      )}
      
      <Dialog open={showLeave} onOpenChange={(open) => !leaving && setShowLeave(open)}>
        <DialogContent className="max-w-md" aria-label="Thoát bài thi?">
          <DialogHeader>
            <DialogTitle>Thoát bài thi?</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 text-sm leading-6 text-slate-600">
            <p>
              Bạn đã làm {answeredCount}/{totalQuestions} câu, còn{" "}
              <strong className="tabular-nums text-slate-900">{formatTime(timeLeft)}</strong>.
            </p>
            <p>
              Đáp án đã chọn được lưu, nhưng <strong className="text-slate-900">đồng hồ vẫn chạy khi bạn thoát</strong>.
              {deadline !== null && (
                <>
                  {" "}Để làm tiếp, hãy quay lại trước{" "}
                  {new Date(deadline).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}.
                </>
              )}
            </p>
            {saveError && (
              <p role="alert" className="font-medium text-red-700">
                Câu trả lời gần nhất chưa lưu được. Nếu vẫn thoát, bạn có thể mất câu đó.
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <Button className="h-11" onClick={() => setShowLeave(false)} disabled={leaving}>
              Ở lại làm tiếp
            </Button>
            <Button variant="outline" className="h-11" onClick={leaveExam} disabled={leaving}>
              {leaving ? "Đang thoát..." : "Thoát, làm tiếp sau"}
            </Button>
            <Button
              variant="ghost"
              className="h-11"
              onClick={() => {
                setShowLeave(false);
                confirmSubmit();
              }}
              disabled={leaving}
            >
              Nộp bài và xem kết quả
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {mode !== "practice" && activeGroup?.audio_url && (
        <audio 
          ref={audioRef}
          src={activeGroup.audio_url} 
          onEnded={handleAudioEnded}
          className="hidden"
          controls={false}
        />
      )}
    </div>
  );
}
