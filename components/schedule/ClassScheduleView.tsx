"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ScheduleFilter, ScheduleLesson } from "@/constants/schedule";
import type { TeacherClassSchedule } from "@/src/mock/schedule";
import ClassSummary from "./ClassSummary";
import LessonDrawer from "./LessonDrawer";
import RoadmapView from "./RoadmapView";
import ScheduleBreadcrumb from "./ScheduleBreadcrumb";
import ScheduleTable from "./ScheduleTable";
import WeeklySchedule from "./WeeklySchedule";

const FILTERS: { key: ScheduleFilter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "not_studied", label: "Chưa học" },
  { key: "studied", label: "Đã học" },
  { key: "has_homework", label: "Có homework" },
];

type ClassScheduleViewProps = {
  classData: TeacherClassSchedule;
  mode: "teacher" | "student";
  backHref?: string;
  scheduleOverviewHref?: string;
};

export default function ClassScheduleView({
  classData,
  mode,
  backHref,
  scheduleOverviewHref,
}: ClassScheduleViewProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ScheduleFilter>("all");
  const [viewMode, setViewMode] = useState<"weekly" | "table" | "roadmap">("weekly");
  const [selectedLesson, setSelectedLesson] = useState<ScheduleLesson | null>(null);

  const filteredLessons = useMemo(() => {
    return classData.lessons.filter((lesson) => {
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
  }, [classData.lessons, search, filter]);

  const breadcrumbItems =
    mode === "teacher"
      ? [
          { label: "Dashboard", href: "/dashboard/teacher" },
          { label: "Lịch giảng dạy", href: scheduleOverviewHref ?? "/dashboard/teacher/schedule" },
          { label: classData.className },
        ]
      : [
          { label: "Dashboard", href: "/dashboard/student" },
          { label: "Lịch học", href: scheduleOverviewHref ?? "/dashboard/student/schedule" },
          { label: classData.className },
        ];

  return (
    <div className="space-y-6">
      <ScheduleBreadcrumb items={breadcrumbItems} />

      <ClassSummary classData={classData} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {backHref ? (
            <Link
              href={backHref}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
            >
              ← Quay lại
            </Link>
          ) : null}
          {mode === "teacher" ? (
            <>
              <button
                type="button"
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
              >
                Sửa lịch
              </button>
              <button
                type="button"
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
              >
                Thêm buổi học
              </button>
            </>
          ) : null}
        </div>

        <div className="flex rounded-xl border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode("weekly")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              viewMode === "weekly"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:text-blue-600"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Lịch
          </button>
          <button
            type="button"
            onClick={() => setViewMode("roadmap")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              viewMode === "roadmap"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:text-blue-600"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            Lộ trình
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              viewMode === "table"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-600 hover:text-blue-600"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Bảng
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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

      {viewMode === "weekly" ? (
        <WeeklySchedule
          lessons={filteredLessons}
          mode={mode}
          onSelectLesson={setSelectedLesson}
        />
      ) : viewMode === "roadmap" ? (
        <RoadmapView
          lessons={filteredLessons}
          onSelectLesson={setSelectedLesson}
        />
      ) : (
        <ScheduleTable
          lessons={filteredLessons}
          onSelectLesson={setSelectedLesson}
        />
      )}

      <LessonDrawer
        lesson={selectedLesson}
        mode={mode}
        onClose={() => setSelectedLesson(null)}
      />
    </div>
  );
}
