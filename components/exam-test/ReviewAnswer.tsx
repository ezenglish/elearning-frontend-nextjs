import { safeHtml } from "@/lib/safe-html";
import { QuestionResponse } from "@/types/exam-test";

interface ReviewAnswerProps {
  question: QuestionResponse;
  selectedOptionId?: string;
}

export function ReviewAnswer({ question, selectedOptionId }: ReviewAnswerProps) {
  const correctOption = question.options.find(o => o.is_correct);
  const isCorrect = correctOption?.option_id === selectedOptionId;

  return (
    <div className="mt-4 p-4 rounded-lg bg-gray-50 border border-gray-200">
      <div className="flex items-center gap-2 mb-2">
        {selectedOptionId ? (
          isCorrect ? (
            <span className="text-green-700 font-semibold flex items-center gap-1">
              Đúng
            </span>
          ) : (
            <span className="text-red-700 font-semibold flex items-center gap-1">
              Incorrect
            </span>
          )
        ) : (
          <span className="text-gray-500 font-semibold flex items-center gap-1">
            Chưa trả lời
          </span>
        )}
      </div>

      <div className="text-sm">
        <p className="mb-1">
          <span className="font-semibold text-gray-700">Correct Answer: </span>
          <span className="font-medium text-green-700">{correctOption?.option_label}</span>
        </p>
        
        {question.explanation && (
          <div className="mt-3">
            <p className="font-semibold text-gray-700 mb-1">Explanation:</p>
            <div 
              className="text-gray-600 prose prose-sm max-w-none"
              {...safeHtml(question.explanation)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
