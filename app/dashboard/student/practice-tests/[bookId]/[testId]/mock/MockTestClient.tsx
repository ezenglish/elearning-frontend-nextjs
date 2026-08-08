"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Send, Volume2, VolumeX, ChevronLeft, ChevronRight, Grid, Bookmark, Clock } from "lucide-react";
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
  const { meta, fullTest, loading, error } = useExamTest(testId, undefined, "exam");
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const bookId = params.bookId as string;

  const type = searchParams.get("type");
  const partsParam = searchParams.get("parts");

  const { answers, selectAnswer } = useAnswer(attemptId);
  const { submit, loading: submitting } = useSubmitAttempt();

  const [timeLeft, setTimeLeft] = useState(7200);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [activeGroupIndex, setActiveGroupIndex] = useState(0);

  useEffect(() => {
    if (meta?.duration_minutes) {
      setTimeLeft(meta.duration_minutes * 60);
    }
  }, [meta]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredParts = useMemo(() => {
    if (!fullTest) return [];
    let allowedParts = [1,2,3,4,5,6,7];
    if (type === "listening") allowedParts = [1,2,3,4];
    else if (type === "reading") allowedParts = [5,6,7];
    else if (partsParam) allowedParts = partsParam.split(",").map(Number);
    
    return fullTest.parts.filter(p => allowedParts.includes(p.part_no));
  }, [fullTest, type, partsParam]);

  const allGroups = useMemo(() => {
    return filteredParts.flatMap(part => 
      part.groups.map(group => ({ ...group, part_no: part.part_no }))
    );
  }, [filteredParts]);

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
        <p className="text-red-500 font-medium">{error ?? "Failed to load test data or no parts selected."}</p>
        <Button onClick={() => window.location.reload()} variant="outline">Retry</Button>
      </div>
    );
  }

  const activeGroup = allGroups[activeGroupIndex];
  const groupQuestions = activeGroup.questions || [];
  const startQ = groupQuestions.length > 0 ? getQuestionNumber(groupQuestions[0].question_id) : 0;
  const endQ = groupQuestions.length > 0 ? getQuestionNumber(groupQuestions[groupQuestions.length - 1].question_id) : 0;
  
  const sectionName = activeGroup.part_no <= 4 ? "Listening" : "Reading";
  const totalSectionQuestions = 100;
  const totalQuestions = allQuestions.length;
  const answeredCount = Object.keys(answers).length;
  const instructionText = getInstruction(activeGroup.part_no);

  const handleSubmit = async () => {
    if (attemptId) {
      await submit(attemptId);
      router.push(STUDENT_ROUTES.PRACTICE_REVIEW(bookId, testId, attemptId));
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white font-sans">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 bg-[#1e3a5f] text-white">
        <div className="flex items-center gap-4 w-[200px]">
          <div className="bg-white p-1 rounded">
            <img src="/logo.png" alt="Logo" className="h-6 w-auto object-contain" onError={(e) => { e.currentTarget.style.display = 'none' }} />
          </div>
        </div>
        <div className="flex-1 text-center text-lg font-semibold tracking-wide">
          {sectionName}: Questions {startQ} {endQ !== startQ ? `- ${endQ}` : ''} of {totalSectionQuestions}
        </div>
        <div className="flex items-center justify-end gap-3 w-[200px]">
          {activeGroup.part_no <= 4 && (
            <button onClick={() => setIsMuted(!isMuted)} className="p-2 bg-blue-500/20 rounded-full hover:bg-blue-500/40 transition-colors">
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
          <div className="bg-white text-gray-800 px-3 py-1.5 rounded-full text-sm font-bold flex items-center justify-center min-w-[60px]">
            {answeredCount}/{totalQuestions}
          </div>
          <div className="flex items-center gap-1.5 bg-blue-400/20 px-3 py-1.5 rounded-full text-sm font-medium">
            <Clock className="w-4 h-4" />
            {formatTime(timeLeft)}
          </div>
          <Button onClick={handleSubmit} disabled={submitting} className="bg-[#f59e0b] hover:bg-[#d97706] text-white font-medium h-8 px-4 rounded-full ml-2">
            <Send className="w-3.5 h-3.5 mr-1.5" />
            Submit
          </Button>
        </div>
      </header>

      {/* Main Content: Split Pane */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Pane (Context) */}
        <div className="w-1/2 overflow-y-auto p-8 border-r border-gray-200 bg-white">
          {(instructionText || activeGroup.title) && (
            <h2 className="text-base font-semibold mb-6 text-gray-900">
              {activeGroup.title || instructionText}
            </h2>
          )}
          
          {activeGroup.image_url && (
            <img src={activeGroup.image_url} alt="Question Context" className="max-w-full rounded-lg mb-6 shadow-sm border" />
          )}
          
          {activeGroup.passage_text && (
            <div 
              className="prose prose-sm max-w-none text-gray-800 border border-gray-200 rounded-lg p-6 bg-white shadow-sm"
              dangerouslySetInnerHTML={{ __html: activeGroup.passage_text }}
            />
          )}
        </div>

        {/* Right Pane (Questions) */}
        <div className="w-1/2 overflow-y-auto p-8 bg-[#f8fafc]">
          <h3 className="text-base font-medium mb-6 text-gray-700">Question</h3>
          <div className="space-y-8">
            {groupQuestions.map(q => {
              const qNum = getQuestionNumber(q.question_id);
              const isSelected = answers[q.question_id];
              return (
                <div key={q.question_id} className="space-y-4">
                  <p className="font-medium text-gray-900">
                    {qNum}. {q.question_text}
                  </p>
                  <div className="space-y-2.5">
                    {q.options.map(opt => {
                      const checked = isSelected === opt.option_id;
                      const label = opt.option_label || "A";
                      return (
                        <label 
                          key={opt.option_id} 
                          className={`flex items-center gap-3 p-3.5 border rounded-lg cursor-pointer transition-colors ${checked ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200 hover:bg-gray-50 bg-white'}`}
                        >
                          <input 
                            type="radio" 
                            name={q.question_id}
                            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500" 
                            checked={checked} 
                            onChange={() => selectAnswer(q.question_id, opt.option_id)}
                          />
                          <span className="text-sm text-gray-700">({label}) {opt.option_text}</span>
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

      {/* Footer */}
      <footer className="flex items-center justify-between px-6 py-3 bg-white border-t border-gray-200">
        <div className="flex items-center gap-2">
          <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
            <Bookmark className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-[#22c55e] text-white px-3 py-1.5 rounded text-sm font-semibold flex items-center gap-1.5 mr-2">
            <Grid className="w-4 h-4" />
            {endQ}/{totalQuestions}
          </div>
          <Button 
            variant="outline" 
            size="icon" 
            className="h-8 w-8 bg-blue-500 hover:bg-blue-600 text-white border-none rounded"
            onClick={() => setActiveGroupIndex(prev => Math.max(0, prev - 1))}
            disabled={activeGroupIndex === 0}
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button 
            variant="outline" 
            size="icon" 
            className="h-8 w-8 bg-blue-500 hover:bg-blue-600 text-white border-none rounded"
            onClick={() => setActiveGroupIndex(prev => Math.min(allGroups.length - 1, prev + 1))}
            disabled={activeGroupIndex === allGroups.length - 1}
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>
      </footer>
      
      {activeGroup.audio_url && (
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
