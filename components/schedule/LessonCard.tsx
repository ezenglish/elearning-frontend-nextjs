"use client";

import type { ScheduleLesson } from "@/constants/schedule";
import HomeworkStatus from "./HomeworkStatus";
import LessonBadge from "./LessonBadge";

type LessonCardProps = {
  lesson: ScheduleLesson;
  mode: "teacher" | "student";
  onClick: () => void;
};

export default function LessonCard({ lesson, mode, onClick }: LessonCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="soft-card w-full rounded-2xl border border-slate-200 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            {lesson.session}
          </p>
          <h4 className="mt-1 text-sm font-semibold text-slate-900">{lesson.content}</h4>
        </div>
        <LessonBadge status={lesson.lessonStatus} />
      </div>

      <div className="mt-3 space-y-1 text-xs text-slate-500">
        <p>{lesson.date}</p>
        <p>{lesson.time}</p>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div>
          <p className="text-slate-400">Homework</p>
          <p className="font-medium text-slate-800">
            {lesson.homeworkCount > 0 ? `${lesson.homeworkCount} bài` : "—"}
          </p>
        </div>
        <div>
          <p className="text-slate-400">Tài liệu</p>
          <p className="font-medium text-slate-800">{lesson.material}</p>
        </div>
        <div>
          <p className="text-slate-400">Vocabulary</p>
          <p className="font-medium text-slate-800">{lesson.vocabulary}</p>
        </div>
        {mode === "student" ? (
          <>
            <div>
              <p className="text-slate-400">Điểm HW</p>
              <p className="font-medium text-slate-800">{lesson.homeworkScore ?? "—"}</p>
            </div>
            <div className="col-span-2">
              <p className="text-slate-400">Deadline</p>
              <p className="font-medium text-slate-800">{lesson.deadline}</p>
            </div>
          </>
        ) : (
          <div>
            <p className="text-slate-400">Điểm danh</p>
            <p className="font-medium text-slate-800">18/18</p>
          </div>
        )}
      </div>

      {mode === "student" ? (
        <div className="mt-3">
          <HomeworkStatus status={lesson.homeworkStatus} />
        </div>
      ) : null}
    </button>
  );
}
