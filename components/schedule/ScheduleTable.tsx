"use client";

import type { ScheduleLesson } from "@/constants/schedule";
import HomeworkStatus from "./HomeworkStatus";
import LessonBadge from "./LessonBadge";

type ScheduleTableProps = {
  lessons: ScheduleLesson[];
  onSelectLesson: (lesson: ScheduleLesson) => void;
};

export default function ScheduleTable({
  lessons,
  onSelectLesson,
}: ScheduleTableProps) {
  if (lessons.length === 0) {
    return (
      <div className="soft-card rounded-2xl border border-slate-200 p-12 text-center">
        <p className="text-slate-500">Không tìm thấy buổi học phù hợp.</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="soft-card hidden overflow-hidden rounded-2xl border border-slate-200 lg:block">
        <div className="max-h-[calc(100vh-18rem)] overflow-auto">
          <table className="w-full min-w-[1100px] border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50 shadow-sm">
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3.5">STT</th>
                <th className="px-4 py-3.5">Buổi</th>
                <th className="px-4 py-3.5">Ngày học</th>
                <th className="px-4 py-3.5">Giờ học</th>
                <th className="px-4 py-3.5">Nội dung</th>
                <th className="px-4 py-3.5">Homework</th>
                <th className="px-4 py-3.5">Trạng thái HW</th>
                <th className="px-4 py-3.5">Điểm HW</th>
                <th className="px-4 py-3.5">Deadline</th>
                <th className="px-4 py-3.5">Tài liệu</th>
                <th className="px-4 py-3.5">Vocabulary</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr
                  key={lesson.id}
                  onClick={() => onSelectLesson(lesson)}
                  className="cursor-pointer border-b border-slate-100 transition-colors last:border-0 hover:bg-blue-50/50"
                >
                  <td className="px-4 py-3.5 font-medium text-slate-500">
                    {lesson.stt}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {lesson.session}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{lesson.date}</td>
                  <td className="px-4 py-3.5 text-slate-700">{lesson.time}</td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {lesson.content}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {lesson.homeworkCount > 0
                      ? `${lesson.homeworkCount} bài`
                      : "—"}
                  </td>
                  <td className="px-4 py-3.5">
                    <HomeworkStatus status={lesson.homeworkStatus} />
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {lesson.homeworkScore ?? "—"}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{lesson.deadline}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 text-slate-700">
                      📄 {lesson.material}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1 text-slate-700">
                      📘 {lesson.vocabulary}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile / tablet cards */}
      <div className="space-y-4 lg:hidden">
        {lessons.map((lesson) => (
          <button
            key={lesson.id}
            type="button"
            onClick={() => onSelectLesson(lesson)}
            className="soft-card w-full rounded-2xl border border-slate-200 p-4 text-left transition-all hover:border-blue-200 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-blue-600">{lesson.session}</p>
                <h3 className="mt-1 font-semibold text-slate-900">{lesson.content}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {lesson.date} • {lesson.time}
                </p>
              </div>
              <LessonBadge status={lesson.lessonStatus} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Homework</p>
                <p className="font-medium text-slate-900">
                  {lesson.homeworkCount > 0
                    ? `${lesson.homeworkCount} bài`
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Điểm</p>
                <p className="font-medium text-slate-900">
                  {lesson.homeworkScore ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Deadline</p>
                <p className="font-medium text-slate-900">{lesson.deadline}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Vocabulary</p>
                <p className="font-medium text-slate-900">📘 {lesson.vocabulary}</p>
              </div>
            </div>

            <div className="mt-3">
              <HomeworkStatus status={lesson.homeworkStatus} />
            </div>
          </button>
        ))}
      </div>
    </>
  );
}
