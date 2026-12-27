import { safeHtml } from "@/lib/safe-html";
import { useState } from "react";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { TestMetaResponse, FullTestResponse } from "@/types/exam-test";
import { ExamTopBar } from "./ExamTopBar";
import { QuestionCard } from "./QuestionCard";
import { Button } from "@/components/ui/button";

interface MockExamLayoutProps {
  meta: TestMetaResponse;
  fullTest: FullTestResponse;
  activePartNo: number;
  answers: Record<string, string>;
  submitting: boolean;
  onSelectOption: (questionId: string, optionId: string) => void;
  onSubmit: () => void;
  onSelectPart: (partNo: number) => void;
}

type MobileNavProps = {
  open: boolean;
  meta: TestMetaResponse;
  activePartNo: number;
  onSelectPart: (partNo: number) => void;
  onClose: () => void;
};

function MobileNav({
  open,
  meta,
  activePartNo,
  onSelectPart,
  onClose,
}: MobileNavProps) {
  return (
    <div
      role="dialog"
      aria-modal={open ? true : undefined}
      aria-label="Điều hướng bài thi"
      aria-hidden={!open}
      className={`fixed inset-0 z-50 transform ${open ? "translate-x-0" : "pointer-events-none -translate-x-full"} transition-transform duration-200 ease-in-out lg:hidden`}
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute bottom-0 left-0 top-0 flex w-3/4 max-w-sm flex-col bg-white shadow-xl">
        <div className="border-b p-4 text-lg font-bold">Navigation</div>
        <div className="space-y-2 overflow-y-auto p-4">
          {meta.parts.map((part) => (
            <Button
              key={part.part_no}
              variant={activePartNo === part.part_no ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => {
                onSelectPart(part.part_no);
                onClose();
              }}
            >
              Part {part.part_no}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MockExamLayout({
  meta,
  fullTest,
  activePartNo,
  answers,
  submitting,
  onSelectOption,
  onSubmit,
  onSelectPart,
}: MockExamLayoutProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  useFullscreenModal({
    open: mobileNavOpen,
    onRequestClose: () => setMobileNavOpen(false),
    syncHistory: false,
  });

  const activePart = fullTest.parts.find((p) => p.part_no === activePartNo) || fullTest.parts[0];
  const answeredCount = Object.keys(answers).length;

  const handleSelectOption = (questionId: string, optionId: string) => {
    onSelectOption(questionId, optionId);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
      <ExamTopBar
        title={meta.title}
        totalQuestions={meta.total_questions}
        answeredCount={answeredCount}
        durationMinutes={meta.duration_minutes}
        submitting={submitting}
        onSubmit={onSubmit}
        isMuted={isMuted}
        onToggleMute={() => setIsMuted(!isMuted)}
        onOpenMobileNav={() => setMobileNavOpen(true)}
      />

      <MobileNav
        open={mobileNavOpen}
        meta={meta}
        activePartNo={activePartNo}
        onSelectPart={onSelectPart}
        onClose={() => setMobileNavOpen(false)}
      />

      {/* Part Navigation Desktop */}
      <div className="hidden lg:flex border-b bg-white px-4 py-2 gap-2 overflow-x-auto shadow-sm z-0 items-center">
         <span className="text-sm font-medium text-gray-500 mr-2">Parts:</span>
         {meta.parts.map((part) => (
            <Button
              key={part.part_no}
              variant={activePartNo === part.part_no ? "default" : "ghost"}
              size="sm"
              onClick={() => onSelectPart(part.part_no)}
              className={activePartNo === part.part_no ? "bg-blue-600 hover:bg-blue-700" : ""}
            >
              Part {part.part_no}
            </Button>
          ))}
      </div>

      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {/* Left Panel: Media/Context */}
        <section className="w-full lg:w-1/2 overflow-y-auto bg-white border-b lg:border-b-0 lg:border-r border-border p-4 lg:p-6 custom-scrollbar">
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="text-gray-600 font-medium pb-2 border-b">
                 Part {activePart.part_no} Instructions
              </div>
              
              {activePart.groups.map((group) => {
                const hasMedia = group.passage_text || group.image_url || group.audio_url;
                if (!hasMedia) return null;

                return (
                  <div key={`media-${group.group_id}`} className="space-y-4">
                    {group.audio_url && (
                      <div className="bg-gray-50 p-4 rounded-lg border sticky top-0 z-10 shadow-sm">
                        <audio 
                           controls 
                           className="w-full" 
                           muted={isMuted}
                           src={group.audio_url}
                        >
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    )}

                    {group.image_url && (
                      <div className="border rounded-lg p-2 bg-gray-50">
                        <img 
                          src={group.image_url} 
                          alt="Reference" 
                          className="max-w-full h-auto mx-auto object-contain max-h-[500px]"
                        />
                      </div>
                    )}

                    {group.passage_text && (
                      <div 
                        className="prose prose-blue max-w-none text-gray-800 bg-gray-50 p-6 rounded-lg border border-gray-200 text-lg leading-relaxed shadow-sm"
                        {...safeHtml(group.passage_text)}
                      />
                    )}
                  </div>
                );
              })}
              
              {!activePart.groups.some(g => g.passage_text || g.image_url || g.audio_url) && (
                 <div className="flex h-full items-center justify-center text-slate-500 italic py-20">
                    No media content for this part.
                 </div>
              )}
            </div>
        </section>

        {/* Right Panel: Questions */}
        <section className="w-full lg:w-1/2 overflow-y-auto bg-slate-50 p-4 lg:p-6 custom-scrollbar">
           <div className="max-w-3xl mx-auto space-y-6 pb-20">
              <div className="text-gray-600 font-medium pb-2 border-b flex justify-between items-center sticky top-0 bg-slate-50 z-10 pt-2">
                 <span>Questions</span>
              </div>

              {activePart.groups.map((group) => (
                <div key={`questions-${group.group_id}`} className="space-y-6">
                   {group.questions.map((question) => (
                     <QuestionCard
                       key={question.question_id}
                       question={question}
                       mode="exam"
                       selectedOptionId={answers[question.question_id]}
                       onSelectOption={(optionId) => handleSelectOption(question.question_id, optionId)}
                     />
                   ))}
                </div>
              ))}
           </div>
        </section>
      </div>
    </div>
  );
}
