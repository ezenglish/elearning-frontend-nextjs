"use client";

import { useMemo, useState } from "react";
import {
  SCHEDULE_LESSONS,
  type ScheduleFilter,
  type ScheduleLesson,
} from "@/constants/schedule";
import ScheduleDrawer from "@/components/schedule/ScheduleDrawer";
import ScheduleTable from "@/components/schedule/ScheduleTable";

const FILTERS: { key: ScheduleFilter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "not_studied", label: "Chưa học" },
  { key: "studied", label: "Đã học" },
  { key: "has_homework", label: "Có homework" },
];

export default function SchedulePage() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ScheduleFilter>("all");
  const [selectedLesson, setSelectedLesson] = useState<ScheduleLesson | null>(
    null
  );

  const filteredLessons = useMemo(() => {
    return SCHEDULE_LESSONS.filter((lesson) => {
      const matchesSearch =
        search === "" ||
        lesson.content.toLowerCase().includes(search.toLowerCase()) ||
        lesson.session.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "not_studied" && lesson.lessonStatus === "pending") ||
        (filter === "studied" && lesson.lessonStatus === "completed") ||
        (filter === "has_homework" && lesson.homeworkCount > 0);

      return matchesSearch && matchesFilter;
    });
  }, [search, filter]);

  return (
    <div className="section-container section-spacing pt-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Lịch học</h1>
          <p className="mt-2 text-slate-500">
            Theo dõi lịch học, bài tập và tài liệu của từng buổi học.
          </p>
        </div>

        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative max-w-md flex-1">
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
                placeholder="Tìm buổi học, nội dung..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    filter === f.key
                      ? "bg-blue-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-600"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12s5.37 12 12 12 12-5.37 12-12S18.63 0 12 0zm-1.5 17.25V14.5H8.25v-2h2.25V9.5c0-1.24 1.01-2.25 2.25-2.25h2.25v2h-2.25c-.41 0-.75.34-.75.75v3h2.25l-.75 2.25H12v2.75h-1.5z" />
            </svg>
            Đồng bộ Google Calendar
          </button>
        </div>

        <ScheduleTable
          lessons={filteredLessons}
          onSelectLesson={setSelectedLesson}
        />
      </div>

      <ScheduleDrawer
        lesson={selectedLesson}
        onClose={() => setSelectedLesson(null)}
      />
    </div>
  );
}
