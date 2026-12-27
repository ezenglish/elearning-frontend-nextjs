import { safeHtml } from "@/lib/safe-html";
import { QuestionResponse } from "@/types/exam-test";
import { CheckCircle2, XCircle, Star, Sparkles } from "lucide-react";
import { useState } from "react";

interface QuestionCardProps {
  question: QuestionResponse;
  mode: "exam" | "review";
  selectedOptionId?: string;
  onSelectOption?: (optionId: string) => void;
}

export function QuestionCard({ question, mode, selectedOptionId, onSelectOption }: QuestionCardProps) {
  const [showExplanation, setShowExplanation] = useState(false);

  const correctOption = question.options.find(o => o.is_correct);
  const isAnswered = !!selectedOptionId;
  const isCorrect = isAnswered && selectedOptionId === correctOption?.option_id;

  return (
    <div className="bg-white border rounded-xl p-5 mb-4 shadow-sm relative">
      {/* Top action icons if any */}
      {mode === "review" && (
        <div className="absolute top-4 right-4 text-gray-300 hover:text-yellow-400 cursor-pointer">
          <Star className="w-5 h-5" />
        </div>
      )}

      <div className="mb-4">
        {mode === "review" && (
          <div className="mb-3">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold ${
              !isAnswered ? "text-gray-500 bg-gray-100" :
              isCorrect ? "text-green-600 bg-green-50 border border-green-200" :
              "text-red-600 bg-red-50 border border-red-200"
            }`}>
              {!isAnswered ? "Chưa trả lời" : isCorrect ? "Đúng" : "Sai"}
            </span>
          </div>
        )}
        <h4 className="text-base text-gray-900 font-medium leading-relaxed">
          {question.question_text}
        </h4>
      </div>

      <div className="space-y-2.5">
        {question.options.map((option, index) => {
          const isSelected = selectedOptionId === option.option_id;
          const isCorrectOption = option.is_correct;
          const letter = String.fromCharCode(65 + index); // A, B, C, D...

          let optionClass = "border p-3.5 rounded-lg flex items-center gap-3 transition-colors ";
          let icon = null;

          if (mode === "exam") {
            optionClass += isSelected
              ? "border-blue-500 bg-blue-50 cursor-pointer"
              : "border-gray-200 hover:bg-gray-50 cursor-pointer";
          } else {
            if (isCorrectOption) {
              optionClass += "border-green-500 bg-green-50/50 text-green-900";
              icon = <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />;
            } else if (isSelected && !isCorrectOption) {
              optionClass += "border-red-500 bg-red-50/50 text-red-900";
              icon = <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />;
            } else {
              optionClass += "border-gray-200 text-gray-700 bg-white opacity-80";
            }
          }

          return (
            <div
              key={option.option_id}
              className={optionClass}
              onClick={() => {
                if (mode === "exam" && onSelectOption) {
                  onSelectOption(option.option_id);
                }
              }}
            >
              <div className="flex-1 flex gap-3 items-center">
                <span className="font-semibold text-gray-900">({letter})</span>
                <span className="flex-1">{option.option_text}</span>
              </div>
              {icon && <div>{icon}</div>}
            </div>
          );
        })}
      </div>

      {mode === "review" && question.explanation && (
        <div className="mt-5 pt-4 border-t border-gray-100">
          <label className="flex items-center gap-2 mb-2 cursor-pointer select-none text-sm font-medium text-purple-700 w-fit">
            <Sparkles className="w-4 h-4" />
            <span>Giải thích chi tiết</span>
            <div className={`ml-2 w-8 h-4 rounded-full transition-colors relative flex items-center ${showExplanation ? 'bg-purple-500' : 'bg-gray-300'}`}>
              <div className={`absolute w-3 h-3 rounded-full bg-white transition-transform ${showExplanation ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </div>
            <input type="checkbox" className="hidden" checked={showExplanation} onChange={(e) => setShowExplanation(e.target.checked)} />
          </label>
          
          {showExplanation && (
            <div className="mt-3 p-4 bg-purple-50/50 border border-purple-100 rounded-lg text-sm text-gray-800 shadow-sm">
              <div {...safeHtml(question.explanation)} className="prose prose-sm prose-purple max-w-none" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}