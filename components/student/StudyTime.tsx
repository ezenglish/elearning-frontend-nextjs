"use client";

import { useEffect, useState } from "react";
import DataState from "@/components/dashboard/DataState";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDuration } from "@/lib/attempt-label";
import { studentService, type StatsRange, type StudyStats } from "@/services/student.service";
import { TONES } from "@/constants/tones";

const RANGES: { days: StatsRange; label: string }[] = [
  { days: 1, label: "Hôm nay" },
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
];

const shortDay = (day: string) => day.slice(5).split("-").reverse().join("/");
/** Under a minute still counts as some study. */
const duration = (seconds: number) => (seconds > 0 && seconds < 60 ? "Dưới 1 phút" : formatDuration(seconds));

/** Time, questions and words of the chosen days. */
export function StudyTime() {
  const [range, setRange] = useState<StatsRange>(7);
  const [loaded, setLoaded] = useState<{ range: StatsRange; stats: StudyStats } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    studentService
      .getStudyStats(range)
      .then((stats) => {
        if (cancelled) return;
        setLoaded({ range, stats });
        setError("");
      })
      .catch((err) => !cancelled && setError(getApiErrorMessage(err, "Không tải được thời gian học.")));
    return () => {
      cancelled = true;
    };
  }, [range]);

  const stats = loaded?.stats;
  return (
    <section className="soft-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">Thời gian học</h2>
        <div role="group" aria-label="Khoảng thời gian" className="flex gap-2">
          {RANGES.map((item) => (
            <button
              key={item.days}
              type="button"
              aria-pressed={range === item.days}
              onClick={() => setRange(item.days)}
              className={`min-h-10 rounded-lg border px-3 text-sm font-semibold ${
                range === item.days
                  ? "border-primary bg-primary-light text-primary-hover"
                  : "border-border bg-surface text-slate-700 hover:border-primary"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      {error || !stats ? (
        <DataState loading={!error} error={error} empty="" />
      ) : (
        <div className={loaded.range === range ? "" : "opacity-60"}>
          <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
            {[
              ["Thời gian", stats.seconds ? duration(stats.seconds) : "0 phút", TONES.exam],
              ["Câu đã làm", stats.questions, TONES.exam],
              ["Từ đã học", stats.words, TONES.words],
              ...(loaded.range > 1 ? [["Số ngày có học", `${stats.activeDays}/${loaded.range}`, TONES.people]] : []),
            ].map(([label, value, tone]) => (
              <div key={label} data-tone={tone}>
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="text-xl font-bold tabular-nums text-tone">{value}</dd>
              </div>
            ))}
          </dl>
          {loaded.range > 1 && stats.seconds > 0 && <TimeChart days={stats.days} />}
          <p className="mt-3 text-sm text-slate-600">
            Tính từ bài đã nộp và thẻ từ đã trả lời, không tính lúc bạn chỉ mở trang.
          </p>
        </div>
      )}
    </section>
  );
}

/** Steps of the axis in minutes: the first one that covers the highest bar. */
const SCALES = [10, 20, 30, 60, 90, 120, 180, 240, 360, 480, 720];

function TimeChart({ days }: { days: StudyStats["days"] }) {
  const [active, setActive] = useState<number | null>(null);
  const highest = Math.max(...days.map((day) => day.seconds)) / 60;
  const max = SCALES.find((scale) => scale >= highest) ?? Math.ceil(highest / 60) * 60;
  const shown = active === null ? null : days[active];

  return (
    <figure className="mt-5">
      <figcaption className="text-sm text-slate-600">Số phút học mỗi ngày</figcaption>
      <div className="mt-4 flex gap-3">
        <div className="relative h-36 w-8 shrink-0 text-right text-xs tabular-nums text-slate-600" aria-hidden="true">
          {[max, max / 2, 0].map((value) => (
            <span key={value} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (value / max) * 100}%` }}>
              {value}
            </span>
          ))}
        </div>
        <div className="relative h-36 min-w-0 flex-1" onPointerLeave={() => setActive(null)}>
          {[0, 50, 100].map((top) => (
            <span key={top} className="absolute inset-x-0 border-t border-border" style={{ top: `${top}%` }} aria-hidden="true" />
          ))}
          <ol className="absolute inset-0 flex items-end">
            {days.map((day, index) => (
              <li
                key={day.day}
                tabIndex={0}
                aria-label={`${shortDay(day.day)}: ${day.seconds ? duration(day.seconds) : "không học"}, ${day.questions} câu, ${day.words} từ`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                className="flex h-full min-w-0 flex-1 items-end justify-center px-px focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span
                  className={`w-full max-w-6 rounded-t ${active === index ? "bg-primary-hover" : "bg-primary"}`}
                  style={{ height: day.seconds ? `max(3px, ${(day.seconds / 60 / max) * 100}%)` : 0 }}
                />
              </li>
            ))}
          </ol>
          {shown && active !== null && (
            <div
              className="pointer-events-none absolute bottom-full z-10 mb-1 w-40 rounded-lg border border-border bg-surface p-2.5 text-sm shadow-lg"
              style={{ left: `clamp(0px, calc(${((active + 0.5) / days.length) * 100}% - 5rem), calc(100% - 10rem))` }}
            >
              <p className="font-bold text-slate-900">{shown.seconds ? duration(shown.seconds) : "Không học"}</p>
              <p className="text-slate-600">
                {shown.questions} câu, {shown.words} từ
              </p>
              <p className="text-slate-600">{shortDay(shown.day)}</p>
            </div>
          )}
        </div>
      </div>
      <div className="ml-11 mt-2 flex justify-between text-xs tabular-nums text-slate-600" aria-hidden="true">
        <span>{shortDay(days[0].day)}</span>
        <span>{shortDay(days[days.length - 1].day)}</span>
      </div>
    </figure>
  );
}
