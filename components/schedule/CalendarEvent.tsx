"use client";

import type { CalendarOverviewEvent } from "@/src/mock/schedule";
import { CLASS_COLOR_STYLES } from "@/src/mock/schedule";

type CalendarEventProps = {
  event: CalendarOverviewEvent;
  onClick: (classId: string) => void;
};

export default function CalendarEvent({ event, onClick }: CalendarEventProps) {
  const colorStyle = CLASS_COLOR_STYLES[event.color];

  return (
    <button
      type="button"
      onClick={() => onClick(event.classId)}
      className={`group w-full rounded-xl border px-2.5 py-2 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${colorStyle.bg} ${colorStyle.border} ${colorStyle.text}`}
    >
      <p className="text-xs font-bold">{event.startTime}</p>
      <p className="mt-0.5 truncate text-xs font-semibold">{event.className}</p>
      <p className="mt-0.5 truncate text-[10px] opacity-80">
        Buổi {event.lessonNumber} • {event.studentCount} HV
      </p>
      {event.teacher ? (
        <p className="mt-0.5 truncate text-[10px] font-medium opacity-75">
          {event.teacher}
        </p>
      ) : null}
      <p className="mt-0.5 truncate text-[10px] opacity-70">{event.course}</p>
    </button>
  );
}
