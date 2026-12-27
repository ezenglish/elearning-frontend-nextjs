"use client";

import { useMemo } from "react";
import type { CalendarOverviewEvent } from "@/mock/schedule";
import CalendarEvent from "./CalendarEvent";

type TeacherCalendarProps = {
  year: number;
  month: number;
  events: CalendarOverviewEvent[];
  onEventClick: (classId: string) => void;
};

const WEEKDAY_HEADERS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

function getMonthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const totalDays = lastDay.getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

function toDateKey(year: number, month: number, day: number) {
  const m = String(month + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export default function TeacherCalendar({
  year,
  month,
  events,
  onEventClick,
}: TeacherCalendarProps) {
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarOverviewEvent[]>();
    events.forEach((event) => {
      const list = map.get(event.date) ?? [];
      list.push(event);
      map.set(event.date, list);
    });
    return map;
  }, [events]);

  if (events.length === 0) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl bg-primary-light px-5 py-4 text-slate-900">
          Không có lớp học phù hợp trong tháng này. Thử đổi bộ lọc hoặc chọn tháng khác.
        </div>
        <div className="soft-card overflow-hidden">
          <CalendarGrid
            year={year}
            month={month}
            eventsByDate={eventsByDate}
            onEventClick={onEventClick}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="soft-card overflow-hidden">
      <CalendarGrid
        year={year}
        month={month}
        eventsByDate={eventsByDate}
        onEventClick={onEventClick}
      />
    </div>
  );
}

type CalendarGridProps = {
  year: number;
  month: number;
  eventsByDate: Map<string, CalendarOverviewEvent[]>;
  onEventClick: (classId: string) => void;
};

function CalendarGrid({ year, month, eventsByDate, onEventClick }: CalendarGridProps) {
  const today = new Date();
  const isTodayMonth = today.getFullYear() === year && today.getMonth() === month;
  const todayDate = today.getDate();
  const cells = getMonthGrid(year, month);

  return (
    <>
      <div className="hidden border-b border-border bg-slate-50 md:grid md:grid-cols-7">
        {WEEKDAY_HEADERS.map((day) => (
          <div
            key={day}
            className="p-3 text-sm font-semibold text-slate-900"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 p-3 md:grid-cols-7 md:gap-0 md:p-0">
        {cells.map((day, index) => {
          if (day === null) {
            return (
              <div
                key={`empty-${index}`}
                className="hidden min-h-[120px] border-b border-r border-border bg-slate-50/50 md:block"
              />
            );
          }

          const dateKey = toDateKey(year, month, day);
          const dayEvents = eventsByDate.get(dateKey) ?? [];
          const isToday = isTodayMonth && day === todayDate;

          return (
            <div
              key={dateKey}
              className={`${dayEvents.length || isToday ? "" : "hidden md:block"} rounded-xl border border-border p-3 ${isToday ? "bg-primary-light" : "bg-white"} md:min-h-[120px] md:rounded-none md:border-0 md:border-b md:border-r md:border-border md:p-2`}
            >
              <div className="mb-2 flex items-center justify-between md:mb-1">
                <span
                  className={`text-sm font-semibold ${isToday ? "text-primary-hover" : "text-slate-900"}`}
                  aria-current={isToday ? "date" : undefined}
                >
                  {day}
                </span>
                <span className="text-sm text-slate-600 md:hidden">
                  {WEEKDAY_HEADERS[index % 7]}
                </span>
              </div>
              <div className="space-y-1.5">
                {dayEvents.map((event) => (
                  <CalendarEvent
                    key={event.id}
                    event={event}
                    onClick={onEventClick}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
