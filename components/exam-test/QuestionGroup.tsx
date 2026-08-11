import { QuestionGroupResponse } from "@/types/exam-test";
import { QuestionCard } from "./QuestionCard";
import { useState } from "react";
import { Volume2, FileText, ChevronDown, ChevronUp, Image as ImageIcon } from "lucide-react";

interface QuestionGroupProps {
  group: QuestionGroupResponse;
  mode: "exam" | "review";
  answers: Record<string, string>;
  onSelectOption?: (questionId: string, optionId: string) => void;
}

export function QuestionGroup({ group, mode, answers, onSelectOption }: QuestionGroupProps) {
  const [showTranscript, setShowTranscript] = useState(false);
  const [showPassageTranslation, setShowPassageTranslation] = useState(false); // To add translation feature later

  const hasContext = group.passage_text || group.image_url || group.audio_url || group.title || group.instructions;

  return (
    <div className="mb-8">
      {/* Group Context (Passage, Audio, Image) */}
      {hasContext && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6 overflow-hidden">
          {/* Header/Instructions */}
          {(group.title || group.instructions) && (
            <div className="bg-slate-50 border-b border-gray-200 p-4">
              {group.title && (
                <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                  {group.title}
                </h3>
              )}
              {group.instructions && (
                <p className="text-gray-600 text-sm mt-1">{group.instructions}</p>
              )}
            </div>
          )}

          <div className="p-5 space-y-6">
            {/* Audio & Transcript */}
            {group.audio_url && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-3 flex items-center gap-4">
                  <Volume2 className="w-5 h-5 text-blue-500 flex-shrink-0" />
                  <audio controls className="w-full h-10 outline-none">
                    <source src={group.audio_url} type="audio/mpeg" />
                    Trình duyệt không hỗ trợ.
                  </audio>
                </div>
                
                {mode === "review" && group.transcript && (
                  <div className="border border-blue-100 rounded-lg overflow-hidden">
                    <label className="flex items-center justify-between p-3 bg-blue-50/50 cursor-pointer select-none">
                      <div className="flex items-center gap-2 text-blue-700 font-medium text-sm">
                        <FileText className="w-4 h-4" />
                        Transcript
                      </div>
                      <div className={`relative w-9 h-5 rounded-full transition-colors flex items-center ${showTranscript ? 'bg-blue-500' : 'bg-gray-300'}`}>
                        <div className={`absolute w-4 h-4 rounded-full bg-white transition-transform ${showTranscript ? 'translate-x-4.5' : 'translate-x-0.5'}`} />
                      </div>
                      <input type="checkbox" className="hidden" checked={showTranscript} onChange={(e) => setShowTranscript(e.target.checked)} />
                    </label>
                    
                    {showTranscript && (
                      <div 
                        className="p-4 text-sm text-gray-700 whitespace-pre-wrap bg-white border-t border-blue-100"
                        dangerouslySetInnerHTML={{ __html: group.transcript }}
                      />
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Image */}
            {group.image_url && (
              <div className="rounded-lg border border-gray-200 p-2 bg-gray-50 flex justify-center">
                <img 
                  src={group.image_url} 
                  alt="Question visual context" 
                  className="max-w-full rounded-md object-contain max-h-[500px]"
                />
              </div>
            )}

            {/* Reading Passage */}
            {(group.passage_title || group.passage_text) && (
              <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                {group.passage_title && (
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <h4 className="font-semibold text-gray-800">{group.passage_title}</h4>
                  </div>
                )}
                {group.passage_text && (
                  <div 
                    className="p-5 prose prose-blue prose-sm max-w-none text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: group.passage_text }}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Questions List */}
      <div className="space-y-4">
        {group.questions.map((question) => (
          <QuestionCard
            key={question.question_id}
            question={question}
            mode={mode}
            selectedOptionId={answers[question.question_id]}
            onSelectOption={(optionId) => {
              if (onSelectOption) {
                onSelectOption(question.question_id, optionId);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
}