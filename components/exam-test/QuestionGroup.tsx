import { QuestionGroupResponse } from "@/types/exam-test";
import { QuestionCard } from "./QuestionCard";

interface QuestionGroupProps {
  group: QuestionGroupResponse;
  mode: "exam" | "review";
  answers: Record<string, string>;
  onSelectOption?: (questionId: string, optionId: string) => void;
}

export function QuestionGroup({ group, mode, answers, onSelectOption }: QuestionGroupProps) {
  return (
    <div className="mb-8">
      {/* Group Context (Passage, Audio, Image) */}
      {(group.passage_text || group.image_url || group.audio_url || group.title) && (
        <div className="bg-white p-6 rounded-lg border mb-6 shadow-sm">
          {group.title && (
            <h3 className="text-lg font-semibold mb-4 text-gray-800">{group.title}</h3>
          )}
          
          {group.audio_url && (
            <div className="mb-4">
              <audio controls className="w-full max-w-md">
                <source src={group.audio_url} type="audio/mpeg" />
                Your browser does not support the audio element.
              </audio>
            </div>
          )}

          {group.image_url && (
            <div className="mb-4">
              <img 
                src={group.image_url} 
                alt="Question Reference" 
                className="max-w-full h-auto rounded-md object-contain max-h-[400px]"
              />
            </div>
          )}

          {group.passage_text && (
            <div 
              className="prose prose-blue max-w-none text-gray-700 bg-gray-50 p-4 rounded-md border border-gray-100"
              dangerouslySetInnerHTML={{ __html: group.passage_text }}
            />
          )}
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