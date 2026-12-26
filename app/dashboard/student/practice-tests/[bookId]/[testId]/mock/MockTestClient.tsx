"use client";

import { practiceTestService } from "@/services/practice-test.service";
import { useState, useEffect, useMemo, useRef } from "react";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Send, Volume2, VolumeX, ChevronLeft, ChevronRight, Grid, Bookmark, Clock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAnswer } from "@/hooks/practice/useAnswer";
import { useSubmitAttempt } from "@/hooks/practice/useSubmitAttempt";
import { useRouter, useParams, useSearchParams } from "next/navigation";
import { STUDENT_ROUTES } from "@/constants/routes";

interface MockTestClientProps {
  testId: string;
  attemptId: string;
  mode?: "mock" | "practice";
}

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
  const params = useParams();
  const searchParams = useSearchParams();
  const bookId = params.bookId as string;

  const type = searchParams.get("type");
  const partsParam = searchParams.get("parts");
  const partParam = searchParams.get("part"); // Param part số ít - dùng để chỉ part hiện tại cần hiển thị

  const [isSubmittingExam, setIsSubmittingExam] = useState(false);
  const { submit, loading: submitting } = useSubmitAttempt();
  const isSubmitting = submitting || isSubmittingExam;
  const { answers, selectAnswer, waitForPendingAnswers, saveError, clearSaveError } = useAnswer(attemptId, isSubmitting);
  const submitGuardRef = useRef(false);

  const [timeLeft, setTimeLeft] = useState(7200);
  // The countdown (and its auto-submit) only starts once the real time is known.
  const [timerReady, setTimerReady] = useState(mode === "practice");
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [activeGroupIndex, setActiveGroupIndex] = useState(0);
  const [showQuestionPanel, setShowQuestionPanel] = useState(false);
  const [showScript, setShowScript] = useState(false);

  useEffect(() => {
    setShowScript(false);
  }, [activeGroupIndex]);

  // Mock exams: the server knows when the attempt started, so reloading the
  // page does not give the time back.
  useEffect(() => {
    if (mode === "practice" || !attemptId) return;
    let cancelled = false;
    const load = () =>
      practiceTestService
        .getRemainingSeconds(attemptId)
        .then((seconds) => {
          if (cancelled) return;
          setTimeLeft(seconds);
          setTimerReady(true);
        })
        .catch(() => {
          if (!cancelled) retry = window.setTimeout(load, 3000);
        });
    let retry = 0;
    load();
    return () => {
      cancelled = true;
      window.clearTimeout(retry);
    };
  }, [attemptId, mode]);

  useEffect(() => {
    if (mode !== "practice") return;
    // Read duration from query param first (passed from modal)
    const durParam = searchParams.get("duration");
    if (durParam) {
      const dur = parseInt(durParam, 10);
      if (!isNaN(dur) && dur > 0) {
        setTimeLeft(dur * 60);
        return;
      }
    }
    if (type === "listening") {
      setTimeLeft(45 * 60);
    } else if (type === "reading") {
      setTimeLeft(75 * 60);
    } else if (meta?.duration_minutes) {
      setTimeLeft(meta.duration_minutes * 60);
    }
  }, [meta, mode, type, searchParams]);

  useEffect(() => {
    if (!timerReady) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [timerReady]);

  // Parts để hiển thị (chỉ 1 part hiện tại)
  const displayParts = useMemo(() => {
    if (!fullTest) return [];
    let allowedParts = [1,2,3,4,5,6,7];
    
    // partParam (số ít) - chỉ hiển thị 1 part cụ thể
    if (partParam) {
      const partNo = parseInt(partParam, 10);
      if (!isNaN(partNo) && partNo >= 1 && partNo <= 7) {
        allowedParts = [partNo];
      }
    } else if (type === "listening") {
      allowedParts = [1,2,3,4];
    } else if (type === "reading") {
      allowedParts = [5,6,7];
    } else if (partsParam) {
      allowedParts = partsParam.split(",").map(Number);
    }
    
    return fullTest.parts.filter(p => allowedParts.includes(p.part_no));
  }, [fullTest, type, partsParam, partParam]);

  // Parts để tính tổng câu hỏi (tất cả parts đã chọn)
  const allSelectedParts = useMemo(() => {
    if (!fullTest) return [];
    
    // Nếu có partsParam, dùng nó để tính tổng
    if (partsParam) {
      const allowedParts = partsParam.split(",").map(Number);
      return fullTest.parts.filter(p => allowedParts.includes(p.part_no));
    }
    
    // Nếu có type, dùng type
    if (type === "listening") {
      return fullTest.parts.filter(p => [1,2,3,4].includes(p.part_no));
    } else if (type === "reading") {
      return fullTest.parts.filter(p => [5,6,7].includes(p.part_no));
    }
    
    // Mặc định tất cả
    return fullTest.parts;
  }, [fullTest, type, partsParam]);

  // Alias for backward compatibility
  const filteredParts = displayParts;

  // Groups của part hiện tại (để hiển thị)
  const displayGroups = useMemo(() => {
    return filteredParts.flatMap(part => 
      part.groups.map(group => ({ ...group, part_no: part.part_no }))
    );
  }, [filteredParts]);

  // Tất cả groups của tất cả parts đã chọn (để navigation)
  const allGroups = useMemo(() => {
    return allSelectedParts.flatMap(part => 
      part.groups.map(group => ({ ...group, part_no: part.part_no }))
    );
  }, [allSelectedParts]);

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
  }, [activeGroupIndex, allGroups]);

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
    clearSaveError();
    try {
      // Wait for all pending answer PATCH requests before submitting
      // This will throw if any answer save failed
      await waitForPendingAnswers();
      const success = await submit(attemptId);
      if (success) {
        router.push(STUDENT_ROUTES.PRACTICE_MOCK_RESULT(bookId, testId, attemptId));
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

  // Auto-submit when timer reaches 0 (uses same handler as manual submit)
  useEffect(() => {
    if (timerReady && timeLeft === 0 && attemptId) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: trigger only on timeLeft change
  }, [timeLeft, timerReady]);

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

  if (error || !meta || !fullTest || allGroups.length === 0) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-gray-50">
        <AlertCircle className="h-12 w-12 text-red-500" />
        <p className="text-red-500 font-medium">{error ?? "Không thể tải dữ liệu bài thi hoặc chưa chọn phần nào."}</p>
        <Button onClick={() => window.location.reload()} variant="outline">Thử lại</Button>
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
    <div className="flex flex-col h-screen bg-white font-sans text-[15px]">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-2.5 bg-[#2B405B] text-white shadow-sm z-10">
        <div className="flex items-center gap-4 w-[250px]">
          <div className="bg-white px-2 py-1 rounded">
            <img src="/1.jpg" alt="Logo" className="h-7 w-auto object-contain" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          </div>
        </div>
        <div className="flex-1 text-center font-medium tracking-wide">
          {sectionName}: Questions {startQ} {endQ !== startQ ? `- ${endQ}` : ''} of {totalQuestions}
        </div>
        <div className="flex items-center justify-end gap-3 w-[250px]">
          {activeGroup?.part_no && activeGroup.part_no <= 4 && (
            <button onClick={() => setIsMuted(!isMuted)} className="w-8 h-8 flex items-center justify-center bg-[#3B82F6] rounded-full hover:bg-blue-600 transition-colors">
              {isMuted ? <VolumeX className="w-4 h-4 text-white" /> : <Volume2 className="w-4 h-4 text-white" />}
            </button>
          )}
          <div className="bg-white text-gray-800 px-3.5 py-1.5 rounded-full text-[13px] font-bold flex items-center justify-center min-w-[65px] shadow-sm">
            {answeredCount}/{totalQuestions}
          </div>
          <div className="flex items-center gap-1.5 bg-[#3B82F6] px-3.5 py-1.5 rounded-full text-[13px] font-semibold text-white shadow-sm">
            <Clock className="w-4 h-4" />
            {timerReady ? formatTime(timeLeft) : "--:--"}
          </div>
          <Button onClick={handleSubmit} disabled={isSubmitting} className="bg-[#F59E0B] hover:bg-[#D97706] text-white font-medium h-8 px-4 rounded-full ml-1 border-none shadow-sm flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed">
            <Send className="w-3.5 h-3.5" />
            Nộp bài 
          </Button>
        </div>
      </header>

      {/* Error Banner for failed answer saves */}
      {saveError && (
        <div className="bg-red-500 text-white px-4 py-2 text-center text-sm font-medium">
          {saveError}
        </div>
      )}

      {/* Main Content: Split Pane */}
      <div className="flex flex-1 overflow-hidden bg-[#F8F9FA]">
        {/* Left Pane (Context) */}
        <div className="w-1/2 overflow-y-auto p-8 bg-white border-r border-gray-200">
          {instructionText && (
            <h2 className="text-[15px] font-medium text-gray-900 mb-6">
              {instructionText}
            </h2>
          )}
          {activeGroup?.title && (
            <h2 className="text-[15px] font-bold text-gray-900 mb-6">
              {activeGroup.title}
            </h2>
          )}
          
          {activeGroup?.image_url && (
            <img src={activeGroup.image_url} alt="Question Context" className="max-w-full rounded-xl mb-6 object-contain" />
          )}
          
          {activeGroup?.passage_text && (
            <div 
              className="prose prose-sm max-w-none text-gray-800 border border-gray-200 rounded-xl p-6 bg-white leading-relaxed"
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
                onClick={() => setShowScript(!showScript)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left font-medium text-gray-800"
              >
                <span>📝 Script</span>
                <span className="text-sm text-blue-600 font-semibold">{showScript ? "Ẩn ▲" : "Hiện ▼"}</span>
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
        <div className="w-1/2 overflow-y-auto p-8 bg-[#F8F9FA]">
          <h3 className="text-[15px] font-medium text-gray-800 mb-6">Question</h3>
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
                        {isCorrect ? "✓ Đúng" : "✗ Sai"}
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

                      let borderBgClass = checked ? 'border-[#3B82F6] bg-[#EFF6FF]' : 'border-gray-200 hover:border-gray-300 bg-white';
                      let textClass = checked ? 'text-gray-900' : 'text-gray-700';
                      if (mode === "practice" && isAnswered) {
                        if (opt.is_correct) {
                          borderBgClass = 'border-green-500 bg-green-50';
                          textClass = 'text-green-900 font-medium';
                        } else if (checked && !opt.is_correct) {
                          borderBgClass = 'border-red-500 bg-red-50';
                          textClass = 'text-red-900';
                        } else {
                          borderBgClass = 'border-gray-200 bg-white opacity-60';
                        }
                      }

                      return (
                        <label 
                          key={opt.option_id} 
                          className={`flex items-center gap-3 p-3.5 border rounded-xl transition-colors ${
                            isSubmitting ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                          } ${borderBgClass}`}
                        >
                          <div className={`w-[18px] h-[18px] rounded-full flex items-center justify-center flex-shrink-0 ${checked ? 'border-2 border-[#3B82F6]' : 'border border-gray-300'}`}>
                            {checked && <div className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />}
                          </div>
                          
                          <input 
                            type="radio" 
                            name={q.question_id}
                            className="hidden" 
                            checked={checked} 
                            disabled={isSubmitting}
                            onChange={() => selectAnswer(q.question_id, opt.option_id)}
                          />
                          <span className={`text-[15px] ${textClass}`}>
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
        <footer className="flex items-center justify-between px-6 py-2.5 bg-white border-t border-gray-200 shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full border-2 border-[#3B82F6]" />
            <button className="text-gray-400 hover:text-gray-600 transition-colors">
              <Bookmark className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button 
              className="bg-[#22C55E] text-white px-3 py-1.5 rounded-md text-[13px] font-bold flex items-center gap-1.5 mr-2 shadow-sm cursor-pointer hover:bg-green-600 transition-colors"
              onClick={() => setShowQuestionPanel(!showQuestionPanel)}
            >
              <Grid className="w-4 h-4" />
              {endQ}/{totalQuestions}
            </button>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8 bg-[#3B82F6] hover:bg-blue-600 text-white border-none rounded-md shadow-sm"
              onClick={() => setActiveGroupIndex(prev => Math.max(0, prev - 1))}
              disabled={activeGroupIndex === 0}
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button 
              variant="outline" 
              size="icon" 
              className="h-8 w-8 bg-[#3B82F6] hover:bg-blue-600 text-white border-none rounded-md shadow-sm"
              onClick={() => setActiveGroupIndex(prev => Math.min(allGroups.length - 1, prev + 1))}
              disabled={activeGroupIndex === allGroups.length - 1}
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </footer>
      )}

      {/* Question Navigation Panel */}
      {showQuestionPanel && (
        <div className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-50 flex flex-col border-l border-gray-200">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h3 className="font-semibold text-gray-800">Danh sách câu hỏi</h3>
            <button 
              onClick={() => setShowQuestionPanel(false)}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-200 transition-colors"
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
                    Part {part.part_no} ({partQuestions.length} questions)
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
                            w-10 h-10 rounded-md text-sm font-medium transition-all
                            ${isCurrentQuestion 
                              ? 'bg-[#3B82F6] text-white ring-2 ring-blue-300' 
                              : isAnswered 
                                ? 'bg-[#22C55E] text-white hover:bg-green-600' 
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
                <div className="w-4 h-4 rounded bg-[#3B82F6]" />
                <span>Hiện tại</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-[#22C55E]" />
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
