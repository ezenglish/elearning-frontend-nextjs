"use client";

export type QuestionBubbleState = "unanswered" | "answered" | "current";

interface ExamSidebarProps {
  questions: { id: string; partNo?: number; label: string }[];
  currentIndex: number;
  answeredIds: Set<string>;
  onNavigate: (index: number) => void;
}

const STATE_CLASSES: Record<QuestionBubbleState, string> = {
  current:
    "bg-blue-600 text-white ring-2 ring-blue-400 ring-offset-1 font-bold",
  answered:
    "bg-emerald-50 text-emerald-700 border border-emerald-300 font-semibold",
  unanswered:
    "bg-white text-slate-600 border border-slate-200 hover:border-blue-300 hover:text-blue-600",
};

export default function ExamSidebar({
  questions,
  currentIndex,
  answeredIds,
  onNavigate,
}: ExamSidebarProps) {
  const answeredCount = answeredIds.size;
  const total = questions.length;
  const pct = total > 0 ? Math.round((answeredCount / total) * 100) : 0;

  // Group by partNo for visual separation
  const grouped: { partNo: number | undefined; indices: number[] }[] = [];
  let lastPart: number | undefined = undefined;
  questions.forEach((q, idx) => {
    if (q.partNo !== lastPart) {
      grouped.push({ partNo: q.partNo, indices: [idx] });
      lastPart = q.partNo;
    } else {
      grouped[grouped.length - 1].indices.push(idx);
    }
  });

  return (
    <aside className="sticky top-[72px] h-[calc(100vh-72px)] w-64 shrink-0 overflow-y-auto border-l border-slate-200 bg-white">
      <div className="p-4">
        {/* Summary */}
        <div className="mb-4 rounded-xl border border-slate-100 bg-slate-50 p-3">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
            <span>Tiến độ</span>
            <span className="font-bold text-blue-600">{pct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {answeredCount} / {total} câu đã trả lời
          </p>
        </div>

        {/* Legend */}
        <div className="mb-4 flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm border border-emerald-300 bg-emerald-50" />
            Đã làm
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm border border-slate-200 bg-white" />
            Chưa làm
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-3 w-3 rounded-sm bg-blue-600" />
            Hiện tại
          </span>
        </div>

        {/* Bubble grid grouped by part */}
        <div className="space-y-4">
          {grouped.map((group, gi) => (
            <div key={gi}>
              {group.partNo != null && (
                <p className="mb-2 text-xs font-bold text-slate-500">
                  Part {group.partNo}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {group.indices.map((idx) => {
                  const q = questions[idx];
                  const state: QuestionBubbleState =
                    idx === currentIndex
                      ? "current"
                      : answeredIds.has(q.id)
                      ? "answered"
                      : "unanswered";

                  return (
                    <button
                      key={q.id}
                      type="button"
                      aria-label={`Câu ${q.label}${answeredIds.has(q.id) ? ", đã trả lời" : ", chưa trả lời"}`}
                      aria-current={idx === currentIndex || undefined}
                      onClick={() => onNavigate(idx)}
                      className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm transition-colors ${STATE_CLASSES[state]}`}
                    >
                      {q.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
