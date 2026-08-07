import { QuestionResponse } from "@/types/exam-test";
import { ReviewAnswer } from "./ReviewAnswer";

interface QuestionCardProps {
  question: QuestionResponse;
  mode: "exam" | "review";
  selectedOptionId?: string;
  onSelectOption?: (optionId: string) => void;
}

export function QuestionCard({ question, mode, selectedOptionId, onSelectOption }: QuestionCardProps) {
  return (
    <div className="bg-white border rounded-lg p-5 mb-4 shadow-sm">
      <div className="mb-4">
        <h4 className="text-base font-semibold text-gray-900">
          <span className="mr-2 text-blue-600">Q.</span>
          {question.question_text}
        </h4>
      </div>

      <div className="space-y-3">
        {question.options.map((option) => {
          const isSelected = selectedOptionId === option.option_id;
          
          let optionClass = "border p-3 rounded-lg flex items-start gap-3 transition-colors ";
          
          if (mode === "exam") {
            optionClass += isSelected
              ? "border-blue-500 bg-blue-50 cursor-pointer"
              : "border-gray-200 hover:bg-gray-50 cursor-pointer";
          } else {
            // Review mode
            if (option.is_correct) {
              optionClass += "border-green-500 bg-green-50";
            } else if (isSelected && !option.is_correct) {
              optionClass += "border-red-500 bg-red-50";
            } else {
              optionClass += "border-gray-200 opacity-70";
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
              <div className="flex-shrink-0 mt-0.5">
                <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                  mode === "exam"
                    ? isSelected ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600"
                    : option.is_correct
                      ? "bg-green-600 text-white"
                      : isSelected ? "bg-red-600 text-white" : "bg-gray-100 text-gray-600"
                }`}>
                  {option.option_label}
                </span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-800">{option.option_text}</p>
              </div>
            </div>
          );
        })}
      </div>

      {mode === "review" && (
        <ReviewAnswer 
          question={question}
          selectedOptionId={selectedOptionId}
        />
      )}
    </div>
  );
}