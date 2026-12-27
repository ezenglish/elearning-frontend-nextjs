import { PracticePart } from "@/types/practice";

interface Props {
  parts: PracticePart[];
  answers: Record<string, string>;
  currentQuestionId: string | null;
  onJump: (questionId: string) => void;
}

export function QuestionNav({ parts, answers, currentQuestionId, onJump }: Props) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-muted-foreground">Bản đồ câu hỏi</h3>
      {parts.map((part) => (
        <div key={part.partNo} className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Part {part.partNo}</p>
          <div className="flex flex-wrap gap-1.5">
            {part.questions.map((q) => {
              const answered = !!answers[q.id];
              const active = q.id === currentQuestionId;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onJump(q.id)}
                  className={`flex h-8 w-8 items-center justify-center rounded text-xs font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : answered
                        ? "bg-primary/20 text-primary"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                  }`}
                >
                  {q.number}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}