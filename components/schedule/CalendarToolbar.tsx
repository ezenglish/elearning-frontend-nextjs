"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";

type CalendarToolbarProps = {
  title?: string;
  subtitle?: string;
  showHeader?: boolean;
  monthLabel: string;
  search: string;
  onSearchChange: (value: string) => void;
  onToday: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  currentMonth: number;
  currentYear: number;
  courseFilter: string;
  onCourseFilterChange: (value: string) => void;
  courses: string[];
};

const MONTHS = [
  "Tháng 1",
  "Tháng 2",
  "Tháng 3",
  "Tháng 4",
  "Tháng 5",
  "Tháng 6",
  "Tháng 7",
  "Tháng 8",
  "Tháng 9",
  "Tháng 10",
  "Tháng 11",
  "Tháng 12",
];

export default function CalendarToolbar({
  title,
  subtitle,
  showHeader = true,
  monthLabel,
  search,
  onSearchChange,
  onToday,
  onPrevMonth,
  onNextMonth,
  onMonthChange,
  onYearChange,
  currentMonth,
  currentYear,
  courseFilter,
  onCourseFilterChange,
  courses,
}: CalendarToolbarProps) {
  return (
    <div className="soft-card mb-5 p-4 sm:p-5">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        {showHeader && title ? (
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h2>
            {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
          </div>
        ) : null}

        <div className={`flex flex-wrap items-center gap-2 ${!showHeader ? "w-full lg:justify-end" : ""}`}>
          <button
            type="button"
            onClick={onToday}
            className="ui-btn ui-btn-outline"
          >
            Hôm nay
          </button>
          <button
            type="button"
            onClick={onPrevMonth}
            className="ui-btn ui-btn-outline"
            aria-label="Tháng trước"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            className="ui-btn ui-btn-outline"
            aria-label="Tháng sau"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            <select
              aria-label="Tháng"
              value={currentMonth}
              onChange={(e) => onMonthChange(Number(e.target.value))}
              className="ui-field w-auto"
            >
              {MONTHS.map((label, index) => (
                <option key={label} value={index}>
                  {label}
                </option>
              ))}
            </select>
            <select
              aria-label="Năm"
              value={currentYear}
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="ui-field w-auto"
            >
              {[2025, 2026, 2027].map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <p className="mt-4 text-lg font-semibold capitalize text-slate-900">{monthLabel}</p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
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
