"use client";

import type { ScheduleLesson } from "@/constants/schedule";
import HomeworkStatus from "./HomeworkStatus";
import LessonBadge from "./LessonBadge";

type RoadmapViewProps = {
  lessons: ScheduleLesson[];
  onSelectLesson: (lesson: ScheduleLesson) => void;
};

export default function RoadmapView({
  lessons,
  onSelectLesson,
}: RoadmapViewProps) {
  const sorted = [...lessons].sort((a, b) => a.stt - b.stt);

  if (sorted.length === 0) {
    return (
      <div className="soft-card rounded-2xl border border-slate-200 p-12 text-center">
        <p className="text-slate-500">Không tìm thấy buổi học phù hợp.</p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop: full roadmap table */}
      <div className="soft-card hidden overflow-hidden rounded-2xl border border-slate-200 lg:block">
        <div className="max-h-[calc(100vh-18rem)] overflow-auto">
          <table className="w-full min-w-[1200px] border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 bg-slate-50 shadow-sm">
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="w-16 px-4 py-3.5 text-center">Buổi</th>
                <th className="px-4 py-3.5">Ngày</th>
                <th className="px-4 py-3.5">Giờ học</th>
                <th className="px-4 py-3.5">Nội dung</th>
                <th className="px-4 py-3.5">Homework</th>
                <th className="px-4 py-3.5">Trạng thái HW</th>
                <th className="px-4 py-3.5">Điểm HW</th>
                <th className="px-4 py-3.5">Deadline</th>
                <th className="px-4 py-3.5">Tài liệu</th>
                <th className="px-4 py-3.5">Vocab</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((lesson, idx) => {
                const isCompleted = lesson.lessonStatus === "completed";
                const isPending = lesson.lessonStatus === "pending";

                return (
                  <tr
                    key={lesson.id}
                    onClick={() => onSelectLesson(lesson)}
                    className={`group cursor-pointer border-b border-slate-100 transition-colors last:border-0 hover:bg-blue-50/50 ${
                      isPending ? "bg-amber-50/30" : ""
                    }`}
                  >
                    {/* Buổi/STT with timeline dot */}
                    <td className="relative px-4 py-4 text-center">
                      {/* Timeline connector line */}
                      {idx > 0 && (
                        <div className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 bg-slate-200" />
                      )}
                      {idx < sorted.length - 1 && (
                        <div className="absolute bottom-0 left-1/2 h-4 w-0.5 -translate-x-1/2 bg-slate-200" />
                      )}
                      <div
                        className={`relative z-10 mx-auto flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold shadow-sm transition-transform group-hover:scale-110 ${
                          isCompleted
                            ? "bg-emerald-500 text-white shadow-emerald-200"
                            : isPending
                              ? "bg-amber-400 text-white shadow-amber-200"
                              : "bg-slate-300 text-white shadow-slate-200"
                        }`}
                      >
                        {isCompleted ? (
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          lesson.stt
                        )}
                      </div>
                    </td>

                    {/* Ngày */}
                    <td className="px-4 py-4">
                      <span className="font-medium text-slate-900">{lesson.date}</span>
                    </td>

                    {/* Giờ học */}
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1.5 text-slate-700">
                        <svg className="h-3.5 w-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {lesson.time}
                      </span>
                    </td>

                    {/* Nội dung */}
                    <td className="px-4 py-4">
                      <div>
                        <p className="font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                          {lesson.content}
                        </p>
                        <div className="mt-1">
                          <LessonBadge status={lesson.lessonStatus} />
                        </div>
                      </div>
                    </td>

                    {/* Homework links */}
                    <td className="px-4 py-4">
                      {lesson.homework.length > 0 ? (
                        <div className="space-y-1">
                          {lesson.homework.map((hw) => (
                            <a
                              key={hw.id}
                              href={`/homework/${hw.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 hover:text-blue-800"
                            >
                              <svg className="h-3 w-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                              </svg>
                              <span className="truncate">{hw.title}</span>
                            </a>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>

                    {/* Trạng thái HW */}
                    <td className="px-4 py-4">
                      <HomeworkStatus status={lesson.homeworkStatus} />
                    </td>

                    {/* Điểm HW */}
                    <td className="px-4 py-4">
                      {lesson.homeworkScore ? (
                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700 ring-1 ring-inset ring-blue-200">
                          {lesson.homeworkScore}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>

                    {/* Deadline */}
                    <td className="px-4 py-4">
                      <span className={`text-sm ${
                        lesson.homeworkStatus === "late"
                          ? "font-semibold text-red-600"
                          : lesson.homeworkStatus === "pending"
                            ? "font-medium text-amber-600"
                            : "text-slate-700"
                      }`}>
                        {lesson.deadline}
                      </span>
                    </td>

                    {/* Tài liệu */}
                    <td className="px-4 py-4">
                      {lesson.materials.length > 0 ? (
                        <div className="space-y-1">
                          {lesson.materials.map((mat) => (
                            <span
                              key={mat}
                              className="flex items-center gap-1 text-xs text-slate-600"
                            >
                              <svg className="h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                              <span className="truncate">{mat}</span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>

                    {/* Vocabulary */}
                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-violet-50 px-2 py-1 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-200">
                        📘 {lesson.vocabulary}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile / tablet: roadmap timeline cards */}
      <div className="space-y-0 lg:hidden">
        {sorted.map((lesson, idx) => {
          const isCompleted = lesson.lessonStatus === "completed";
          const isPending = lesson.lessonStatus === "pending";
          const isLast = idx === sorted.length - 1;

          return (
            <div key={lesson.id} className="relative flex gap-4">
              {/* Timeline rail */}
              <div className="flex flex-col items-center">
                <div
                  className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-sm ${
                    isCompleted
                      ? "bg-emerald-500 text-white shadow-emerald-200"
                      : isPending
                        ? "bg-amber-400 text-white shadow-amber-200"
                        : "bg-slate-300 text-white shadow-slate-200"
                  }`}
                >
                  {isCompleted ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    lesson.stt
                  )}
                </div>
                {!isLast && (
                  <div className="w-0.5 flex-1 bg-slate-200" />
                )}
              </div>

              {/* Card */}
              <button
                type="button"
                onClick={() => onSelectLesson(lesson)}
                className={`mb-4 flex-1 rounded-2xl border p-4 text-left transition-all hover:shadow-md ${
                  isPending
                    ? "border-amber-200 bg-amber-50/50 hover:border-amber-300"
                    : "border-slate-200 bg-white hover:border-blue-200"
                }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-blue-600">
                      Buổi {lesson.stt} • {lesson.date}
                    </p>
                    <h3 className="mt-1 font-semibold text-slate-900">
                      {lesson.content}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {lesson.time}
                    </p>
                  </div>
                  <LessonBadge status={lesson.lessonStatus} />
                </div>

                {/* Info grid */}
                <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                  {/* Homework links */}
                  <div className="col-span-2">
                    <p className="text-xs font-medium text-slate-500">Homework</p>
                    {lesson.homework.length > 0 ? (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {lesson.homework.map((hw) => (
                          <a
                            key={hw.id}
                            href={`/homework/${hw.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-100"
                          >
                            🔗 {hw.title}
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-slate-400">Không có</p>
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Trạng thái HW</p>
                    <div className="mt-1">
                      <HomeworkStatus status={lesson.homeworkStatus} />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Điểm HW</p>
                    <p className="mt-1 font-medium text-slate-900">
                      {lesson.homeworkScore ?? "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Deadline</p>
                    <p className={`mt-1 font-medium ${
                      lesson.homeworkStatus === "late"
                        ? "text-red-600"
                        : "text-slate-900"
                    }`}>
                      {lesson.deadline}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Vocabulary</p>
                    <p className="mt-1 font-medium text-slate-900">
                      📘 {lesson.vocabulary}
                    </p>
                  </div>

                  {/* Materials */}
                  {lesson.materials.length > 0 && (
                    <div className="col-span-2">
                      <p className="text-xs text-slate-500">Tài liệu</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {lesson.materials.map((mat) => (
                          <span
                            key={mat}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                          >
                            📄 {mat}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}
