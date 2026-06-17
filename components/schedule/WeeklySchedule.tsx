"use client";

import { useMemo } from "react";
import type { ScheduleLesson } from "@/constants/schedule";
import { WEEKDAY_LABELS, parseLessonDate } from "@/src/mock/schedule";
import EmptyState from "./EmptyState";
import LessonCard from "./LessonCard";

type WeeklyScheduleProps = {
  lessons: ScheduleLesson[];
  mode: "teacher" | "student";
  onSelectLesson: (lesson: ScheduleLesson) => void;
};

function getWeekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export default function WeeklySchedule({
  lessons,
  mode,
  onSelectLesson,
}: WeeklyScheduleProps) {
  const grouped = useMemo(() => {
    const groups: ScheduleLesson[][] = Array.from({ length: 7 }, () => []);
    lessons.forEach((lesson) => {
      const date = parseLessonDate(lesson.date);
      const index = getWeekdayIndex(date);
      groups[index].push(lesson);
    });
    groups.forEach((group) =>
      group.sort(
        (a, b) =>
          parseLessonDate(a.date).getTime() - parseLessonDate(b.date).getTime()
      )
    );
    return groups;
  }, [lessons]);

  if (lessons.length === 0) {
    return (
      <EmptyState
        title="Chưa có buổi học"
        description="Lịch học sẽ được cập nhật khi có buổi mới."
      />
    );
  }

  return (
    <>
      {/* Desktop: 7-column weekly grid */}
      <div className="hidden lg:grid lg:grid-cols-7 lg:gap-3">
        {WEEKDAY_LABELS.map((label, index) => (
          <div key={label} className="min-w-0">
            <div className="sticky top-0 z-10 mb-3 rounded-xl bg-slate-100 px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-600">
              {label}
            </div>
            <div className="space-y-3">
              {grouped[index].length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                  Trống
                </div>
              ) : (
                grouped[index].map((lesson) => (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    mode={mode}
                    onClick={() => onSelectLesson(lesson)}
                  />
                ))
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Tablet: horizontal scroll */}
      <div className="hidden overflow-x-auto pb-2 md:block lg:hidden">
        <div className="flex min-w-max gap-4">
          {WEEKDAY_LABELS.map((label, index) => (
            <div key={label} className="w-64 shrink-0">
              <div className="mb-3 rounded-xl bg-slate-100 px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide text-slate-600">
                {label}
              </div>
              <div className="space-y-3">
                {grouped[index].map((lesson) => (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    mode={mode}
                    onClick={() => onSelectLesson(lesson)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile: timeline cards */}
      <div className="space-y-4 md:hidden">
        {lessons
          .slice()
          .sort(
            (a, b) =>
              parseLessonDate(b.date).getTime() - parseLessonDate(a.date).getTime()
          )
          .map((lesson) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              mode={mode}
              onClick={() => onSelectLesson(lesson)}
            />
          ))}
      </div>
    </>
  );
}
