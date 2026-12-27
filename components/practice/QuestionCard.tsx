import { PracticeQuestion } from "@/types/practice";
import { QuestionOption } from "./QuestionOption";

interface Props {
  question: PracticeQuestion;
  selectedOptionId?: string;
  onSelectOption: (questionId: string, optionId: string) => void;
}

export function QuestionCard({ question, selectedOptionId, onSelectOption }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-2">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
          {question.number}
        </span>
        {question.text && <p className="pt-0.5">{question.text}</p>}
      </div>

      {question.imageUrl && (
        <img src={question.imageUrl} alt={`Question ${question.number}`} className="max-h-64 rounded-lg" />
      )}

      <div className="space-y-2">
        {question.options.map((option) => (
          <QuestionOption
            key={option.id}
            option={option}
            selected={selectedOptionId === option.id}
            onSelect={() => onSelectOption(question.id, option.id)}
          />
        ))}
      </div>
    </div>
  );
}