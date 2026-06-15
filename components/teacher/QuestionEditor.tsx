import type { HomeworkQuestionData } from "@/constants/homework";
import AnswerSelector from "./AnswerSelector";

type QuestionEditorProps = {
  question: HomeworkQuestionData;
  index: number;
  onChange: (question: HomeworkQuestionData) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  canDelete: boolean;
};

export default function QuestionEditor({
  question,
  index,
  onChange,
  onDuplicate,
  onDelete,
  canDelete,
}: QuestionEditorProps) {
  return (
    <div className="soft-card rounded-2xl border border-slate-200 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Câu hỏi {index + 1}</h3>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onDuplicate}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"
          >
            Nhân bản
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              Xóa
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_200px]">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Nội dung câu hỏi
          </label>
          <textarea
            value={question.text}
            onChange={(e) => onChange({ ...question, text: e.target.value })}
            rows={6}
            placeholder="Dán câu hỏi và các đáp án A, B, C, D..."
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <AnswerSelector
          value={question.correctAnswer}
          onChange={(value) => onChange({ ...question, correctAnswer: value })}
        />
      </div>

      <div className="mt-5">
        <label className="block text-sm font-medium text-slate-700">
          Giải thích
        </label>
        <textarea
          value={question.explanation}
          onChange={(e) => onChange({ ...question, explanation: e.target.value })}
          rows={3}
          placeholder="Giải thích đáp án cho học viên..."
          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
      </div>
    </div>
  );
}
