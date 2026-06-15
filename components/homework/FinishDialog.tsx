type FinishDialogProps = {
  isOpen: boolean;
  score: number;
  correct: number;
  wrong: number;
  timeSpent: string;
  onReview: () => void;
  onBackToSchedule: () => void;
};

export default function FinishDialog({
  isOpen,
  score,
  correct,
  wrong,
  timeSpent,
  onReview,
  onBackToSchedule,
}: FinishDialogProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
      <div className="animate-fade-in relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl">
            🎉
          </div>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Chúc mừng!</h2>
          <p className="mt-2 text-slate-500">Bạn đã hoàn thành bài tập</p>
        </div>

        <div className="mt-6 rounded-2xl bg-blue-50 p-6 text-center">
          <p className="text-sm font-medium text-blue-600">Điểm số</p>
          <p className="mt-1 text-4xl font-bold text-blue-900">{score.toFixed(1)}</p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-slate-500">Đúng</p>
            <p className="mt-1 font-semibold text-emerald-600">{correct}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-slate-500">Sai</p>
            <p className="mt-1 font-semibold text-red-600">{wrong}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-slate-500">Thời gian</p>
            <p className="mt-1 font-semibold text-slate-900">{timeSpent}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onReview}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Xem lại đáp án
          </button>
          <button
            type="button"
            onClick={onBackToSchedule}
            className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            Về Lịch học
          </button>
        </div>
      </div>
    </div>
  );
}
