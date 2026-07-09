"use client";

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
    <div className="sticky top-0 z-20 -mx-1 mb-6 rounded-2xl border border-slate-200 bg-white/95 px-4 py-5 backdrop-blur-sm sm:px-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        {showHeader && title ? (
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {title}
            </h1>
            {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
          </div>
        ) : null}

        <div className={`flex flex-wrap items-center gap-2 ${!showHeader ? "w-full lg:justify-end" : ""}`}>
          <button
            type="button"
            onClick={onToday}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
          >
            Hôm nay
          </button>
          <button
            type="button"
            onClick={onPrevMonth}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
            aria-label="Tháng trước"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={onNextMonth}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
            aria-label="Tháng sau"
          >
            ›
          </button>
          <div className="flex items-center gap-2">
            <select
              value={currentMonth}
              onChange={(e) => onMonthChange(Number(e.target.value))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              {MONTHS.map((label, index) => (
                <option key={label} value={index}>
                  {label}
                </option>
              ))}
            </select>
            <select
              value={currentYear}
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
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
          <svg
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="search"
            placeholder="Tìm lớp học..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <select
          value={courseFilter}
          onChange={(e) => onCourseFilterChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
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
