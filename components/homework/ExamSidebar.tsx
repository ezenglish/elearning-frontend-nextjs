"use client";

interface ExamSidebarProps {
  questions: { id: string; partNo?: number; partTitle?: string; label: string }[];
  currentIndex: number;
  answeredIds: Set<string>;
  /** After submitting: which questions were right. Colours the numbers. */
  results?: Record<string, boolean>;
  onNavigate: (index: number) => void;
}

/** Numbers of all questions, grouped by Part. */
export default function ExamSidebar({ questions, currentIndex, answeredIds, results, onNavigate }: ExamSidebarProps) {
  const groups: { partNo?: number; indices: number[] }[] = [];
  questions.forEach((question, index) => {
    const last = groups[groups.length - 1];
    if (last && last.partNo === question.partNo) last.indices.push(index);
    else groups.push({ partNo: question.partNo, indices: [index] });
  });

  return (
    <nav aria-label="Danh sách câu" className="space-y-4">
      {groups.map((group) => (
        <div key={group.indices[0]}>
          {groups.length > 1 && group.partNo != null ? (
            <p className="mb-2 text-sm text-slate-600">
              {questions[group.indices[0]].partTitle || `Part ${group.partNo}`}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {group.indices.map((index) => {
              const question = questions[index];
              const answered = answeredIds.has(question.id);
              const current = index === currentIndex;
              const right = results?.[question.id];
              const status = results
                ? right
                  ? "đúng"
                  : answered
                    ? "sai"
                    : "bỏ qua"
                : answered
                  ? "đã trả lời"
                  : "chưa trả lời";
              const tone = results
                ? right
                  ? "border-transparent bg-emerald-100 text-emerald-700"
                  : "border-transparent bg-red-100 text-red-700"
                : answered
                  ? "border-transparent bg-blue-100 text-primary-hover"
                  : "border-border bg-white text-slate-600 hover:border-primary";
              return (
                <button
                  key={question.id}
                  type="button"
                  aria-label={`Câu ${question.label}, ${status}`}
                  aria-current={current || undefined}
                  onClick={() => onNavigate(index)}
                  className={`focus-ring h-10 min-w-10 rounded-lg border px-1 text-sm font-semibold tabular-nums ${tone} ${
                    current ? "outline-2 -outline-offset-2 outline-primary" : ""
                  }`}
                >
                  {question.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
