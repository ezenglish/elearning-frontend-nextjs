import type { HomeworkQuestionData } from "@/constants/homework";
import AnswerOption from "./AnswerOption";
import ExplanationCard from "./ExplanationCard";

type HomeworkQuestionProps = {
  question: HomeworkQuestionData;
  selectedAnswer: string | null;
  showResult: boolean;
  onSelectAnswer: (key: string) => void;
};

export default function HomeworkQuestion({
  question,
  selectedAnswer,
  showResult,
  onSelectAnswer,
}: HomeworkQuestionProps) {
  const lines = question.text.split("\n");

  return (
    <div className="soft-card rounded-2xl border border-slate-200 p-6 sm:p-8">
      <div className="space-y-2">
        {lines.map((line, i) => (
          <p
            key={i}
            className={
              i === lines.length - 1 && lines.length > 1
                ? "text-lg font-medium text-slate-900"
                : "text-sm text-slate-500"
            }
          >
            {line}
          </p>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {question.options.map((option) => (
          <AnswerOption
            key={option.key}
            optionKey={option.key}
            label={option.label}
            text={option.text}
            isSelected={selectedAnswer === option.key}
            isCorrect={showResult && option.key === question.correctAnswer}
            isWrong={
              showResult &&
              selectedAnswer === option.key &&
              option.key !== question.correctAnswer
            }
            showResult={showResult}
            disabled={showResult}
            onSelect={() => onSelectAnswer(option.key)}
          />
        ))}
      </div>

      {showResult && selectedAnswer && (
        <div className="mt-6">
          <ExplanationCard explanation={question.explanation} />
        </div>
      )}
    </div>
  );
}
