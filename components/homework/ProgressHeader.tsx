type ProgressHeaderProps = {
  title: string;
  lesson: string;
  deadline: string;
  currentQuestion: number;
  totalQuestions: number;
  progressPercent: number;
};

export default function ProgressHeader({
  title,
  lesson,
  deadline,
  currentQuestion,
  totalQuestions,
  progressPercent,
}: ProgressHeaderProps) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-slate-500">{lesson}</p>
        <p className="mt-1 text-sm text-slate-500">
          Deadline: <span className="font-medium text-slate-700">{deadline}</span>
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">
            Câu hỏi {currentQuestion} / {totalQuestions}
          </span>
          <span className="text-slate-500">{Math.round(progressPercent)}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
