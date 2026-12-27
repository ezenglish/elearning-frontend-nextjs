"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";

type CalendarToolbarProps = {
  monthLabel: string;
  search: string;
  onSearchChange: (value: string) => void;
  onToday: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  courseFilter: string;
  onCourseFilterChange: (value: string) => void;
  courses: string[];
};

export default function CalendarToolbar({
  monthLabel,
  search,
  onSearchChange,
  onToday,
  onPrevMonth,
  onNextMonth,
  courseFilter,
  onCourseFilterChange,
  courses,
}: CalendarToolbarProps) {
  return (
    <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center">
      <div className="flex flex-1 items-center gap-2">
        <h2 className="flex-1 text-lg font-bold text-slate-900 first-letter:uppercase" aria-live="polite">
          {monthLabel}
        </h2>
        <button type="button" onClick={onToday} className="ui-btn ui-btn-outline ui-btn-sm">
          Hôm nay
        </button>
        <button type="button" onClick={onPrevMonth} className="ui-btn ui-btn-outline ui-btn-icon" aria-label="Tháng trước">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" onClick={onNextMonth} className="ui-btn ui-btn-outline ui-btn-icon" aria-label="Tháng sau">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 xl:w-64">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm lớp học"
            placeholder="Tìm lớp học"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="ui-field pl-10 pr-4"
          />
        </div>
        <select
          aria-label="Lọc theo khóa học"
          value={courseFilter}
          onChange={(e) => onCourseFilterChange(e.target.value)}
          className="ui-field sm:w-56"
        >
          <option value="all">Tất cả khóa học</option>
          {courses.map((course) => (
            <option key={course} value={course}>
              {course}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
