export type QuestionState = "unanswered" | "answered" | "wrong" | "current";

type QuestionNavigatorProps = {
  total: number;
  currentIndex: number;
  getQuestionState: (index: number) => QuestionState;
  onNavigate: (index: number) => void;
};

const STATE_STYLES: Record<QuestionState, string> = {
  unanswered: "border-slate-200 bg-white text-slate-600 hover:border-blue-300",
  answered: "border-emerald-300 bg-emerald-50 text-emerald-700",
  wrong: "border-red-300 bg-red-50 text-red-700",
  current: "border-blue-600 bg-blue-600 text-white shadow-md",
};

export default function QuestionNavigator({
  total,
  currentIndex,
  getQuestionState,
  onNavigate,
}: QuestionNavigatorProps) {
  return (
    <div className="soft-card sticky top-24 rounded-2xl border border-slate-200 p-5">
      <h3 className="text-sm font-semibold text-slate-900">Danh sách câu hỏi</h3>

      <div className="mt-4 grid grid-cols-5 gap-2">
        {Array.from({ length: total }, (_, i) => {
          const state = getQuestionState(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => onNavigate(i)}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-medium transition-all ${STATE_STYLES[state]} ${
                i === currentIndex ? "ring-2 ring-blue-200" : ""
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-emerald-300 bg-emerald-50" />
          Đã trả lời đúng
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-red-300 bg-red-50" />
          Trả lời sai
        </div>
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded border border-blue-600 bg-blue-600" />
          Câu hiện tại
        </div>
      </div>
    </div>
  );
}
