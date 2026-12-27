import { Check, Flame } from "lucide-react";
import type { Streak } from "@/services/student.service";

const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

/** Days studied this week, Monday to Sunday. */
export function StreakStrip({ streak }: { streak: Streak }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <p className="flex items-center gap-2 text-slate-900">
        <Flame
          className={`h-5 w-5 ${streak.current > 0 ? "fill-amber-400 text-amber-600" : "text-slate-400"}`}
          aria-hidden="true"
        />
        {streak.current > 0 ? (
          <span>
            <strong>{streak.current} ngày</strong> học liên tiếp
            {!streak.studiedToday && <span className="text-slate-600">, học hôm nay để giữ chuỗi</span>}
          </span>
        ) : (
          <span className="text-slate-600">Học một bài hôm nay để bắt đầu chuỗi ngày học.</span>
        )}
      </p>
      <ol className="flex gap-1.5 sm:gap-2">
        {streak.week.map((day, index) => (
          <li key={day.day} className="flex flex-col items-center gap-1 text-xs font-medium text-slate-600">
            {DAYS[index]}
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                day.studied ? "bg-emerald-700 text-white" : "border border-border bg-slate-50"
              }`}
            >
              {day.studied && <Check className="h-4 w-4" aria-hidden="true" />}
              <span className="sr-only">{day.studied ? "đã học" : "chưa học"}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
