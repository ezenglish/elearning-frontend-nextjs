type FinishDialogProps = {
  isOpen: boolean;
  /** true khi đang gọi API submit */
  isSubmitting?: boolean;
  /** Thông báo lỗi từ API (nếu submit thất bại) */
  submitError?: string | null;
  /** true sau khi submit thành công */
  isSubmitted?: boolean;
  /** Điểm từ server (0–100 hoặc thang khác) */
  score?: number;
  correct?: number;
  wrong?: number;
  total?: number;
  timeSpent?: string;
  onConfirmSubmit: () => void;
  onReview: () => void;
  onBackToSchedule: () => void;
};

export default function FinishDialog({
  isOpen,
  isSubmitting = false,
  submitError = null,
  isSubmitted = false,
  score,
  correct,
  wrong,
  total,
  timeSpent,
  onConfirmSubmit,
  onReview,
  onBackToSchedule,
}: FinishDialogProps) {
  if (!isOpen) return null;

  /* ── Trạng thái: đang nộp bài ── */
  if (isSubmitting) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
        <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl">
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#2B6BF3]/20 border-t-[#2B6BF3]" />
            <p className="text-base font-semibold text-slate-700">Đang nộp bài…</p>
            <p className="text-sm text-slate-400">Vui lòng không tắt trình duyệt</p>
          </div>
        </div>
      </div>
    );
  }

  /* ── Trạng thái: submit thất bại ── */
  if (submitError && !isSubmitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
        <div className="relative w-full max-w-md rounded-2xl border border-red-200 bg-white p-8 shadow-2xl">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-2xl">
              ⚠️
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">Nộp bài thất bại</h2>
            <p className="mt-2 text-sm text-red-600">{submitError}</p>
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onReview}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Quay lại xem bài
            </button>
            <button
              type="button"
              onClick={onConfirmSubmit}
              className="flex-1 rounded-xl bg-[#2B6BF3] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1F5AE0]"
            >
              Thử nộp lại
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Trạng thái: xác nhận nộp bài (chưa nộp) ── */
  if (!isSubmitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
        <div className="relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-2xl">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-2xl">
              📋
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-900">Xác nhận nộp bài</h2>
            <p className="mt-2 text-sm text-slate-500">
              Bạn có chắc muốn nộp bài không? Sau khi nộp sẽ không thể chỉnh sửa.
            </p>
            {timeSpent && (
              <p className="mt-2 text-xs text-slate-400">Thời gian đã làm: {timeSpent}</p>
            )}
          </div>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onReview}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Xem lại bài
            </button>
            <button
              type="button"
              onClick={onConfirmSubmit}
              className="flex-1 rounded-xl bg-[#2B6BF3] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1F5AE0]"
            >
              Nộp bài
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── Trạng thái: đã nộp thành công — hiển thị kết quả ── */
  const displayScore = score ?? 0;
  const displayCorrect = correct ?? 0;
  const displayWrong = wrong ?? (total != null ? total - displayCorrect : 0);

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

        <div className="mt-6 rounded-2xl bg-[#2B6BF3]/8 p-6 text-center">
          <p className="text-sm font-medium text-[#2B6BF3]">Diểm số</p>
          <p className="mt-1 text-4xl font-bold text-[#1F2937]">{displayScore}</p>
          {total != null && (
            <p className="mt-1 text-sm text-[#2B6BF3]/70">/ {total}</p>
          )}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-slate-500">Đúng</p>
            <p className="mt-1 font-semibold text-emerald-600">{displayCorrect}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-slate-500">Sai</p>
            <p className="mt-1 font-semibold text-red-600">{displayWrong}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3">
            <p className="text-slate-500">Thời gian</p>
            <p className="mt-1 font-semibold text-slate-900">{timeSpent ?? "—"}</p>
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
            className="flex-1 rounded-xl bg-[#2B6BF3] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1F5AE0]"
          >
            Về Lịch học
          </button>
        </div>
      </div>
    </div>
  );
}
