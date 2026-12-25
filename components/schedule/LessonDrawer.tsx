"use client";

import type { ScheduleLesson } from "@/constants/schedule";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import HomeworkStatus from "./HomeworkStatus";
import LessonBadge from "./LessonBadge";

type LessonDrawerProps = {
  lesson: ScheduleLesson | null;
  mode: "teacher" | "student";
  onClose: () => void;
};

export default function LessonDrawer({ lesson, mode, onClose }: LessonDrawerProps) {
  const isOpen = lesson !== null;
  useFullscreenModal({
    open: isOpen,
    onRequestClose: onClose,
    syncHistory: false,
  });

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden={!isOpen}
      />

      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!isOpen}
        aria-modal={isOpen ? true : undefined}
        role="dialog"
        aria-label="Chi tiết buổi học"
      >
        {lesson && (
          <>
            <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <p className="text-sm font-medium text-blue-600">{lesson.session}</p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  {lesson.content}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {lesson.date} • {lesson.time}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="Đóng"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <div className="space-y-6">
                <section>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Giáo viên
                  </h3>
                  <p className="mt-2 text-slate-900">{lesson.teacher}</p>
                </section>

                {mode === "teacher" ? (
                  <section>
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                      Ghi chú giảng dạy
                    </h3>
                    <p className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700">
                      {lesson.notes ?? "Chưa có ghi chú cho buổi học này."}
                    </p>
                  </section>
                ) : (
                  <section>
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                      Ghi chú giáo viên
                    </h3>
                    <p className="mt-2 rounded-xl border border-slate-200 bg-amber-50/50 px-3 py-2.5 text-sm text-slate-700">
                      {lesson.notes ?? "Giáo viên chưa để lại ghi chú."}
                    </p>
                  </section>
                )}

                <section>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Mục tiêu buổi học
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {lesson.objectives.map((obj) => (
                      <li key={obj} className="flex items-start gap-2 text-sm text-slate-700">
                        <span className="mt-1 text-blue-600">•</span>
                        {obj}
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Tài liệu
                  </h3>
                  <ul className="mt-2 space-y-2">
                    {lesson.materials.map((mat) => (
                      <li
                        key={mat}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700"
                      >
                        <span>📄</span>
                        {mat}
                      </li>
                    ))}
                  </ul>
                  {mode === "student" ? (
                    <button
                      type="button"
                      className="mt-3 w-full rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
                    >
                      Mở tài liệu
                    </button>
                  ) : null}
                </section>

                <section>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Homework
                  </h3>
                  {lesson.homework.length > 0 ? (
                    <ul className="mt-2 space-y-2">
                      {lesson.homework.map((hw) => (
                        <li key={hw.id}>
                          <a
                            href={`/homework/${hw.id}`}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50"
                          >
                            <span>{hw.title}</span>
                            <span className="text-blue-600">→</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">Không có bài tập</p>
                  )}
                  {mode === "student" ? (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <HomeworkStatus status={lesson.homeworkStatus} />
                      {lesson.homeworkScore ? (
                        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                          Điểm: {lesson.homeworkScore}
                        </span>
                      ) : null}
                      <span className="text-xs text-slate-500">
                        Deadline: {lesson.deadline}
                      </span>
                    </div>
                  ) : null}
                </section>

                <section>
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Vocabulary
                  </h3>
                  <p className="mt-2 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                    <span>📘</span>
                    {lesson.vocabulary}
                  </p>
                  {mode === "student" ? (
                    <button
                      type="button"
                      className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
                    >
                      Mở Vocabulary
                    </button>
                  ) : null}
                </section>

                {lesson.recording && (
                  <section>
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                      Recording
                    </h3>
                    <a
                      href={lesson.recording}
                      className="mt-2 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                    >
                      <span>🎧</span>
                      Nghe lại buổi học
                    </a>
                  </section>
                )}

                {mode === "teacher" ? (
                  <section>
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                      Điểm danh
                    </h3>
                    <div className="mt-2 rounded-xl border border-slate-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
                      18/18 học viên có mặt
                    </div>
                  </section>
                ) : null}

                {mode === "teacher" ? (
                  <section>
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                      Bài nộp homework
                    </h3>
                    <div className="mt-2 space-y-2">
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-sm">
                        <span className="text-slate-700">Đã nộp</span>
                        <span className="font-semibold text-emerald-600">14/18</span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-sm">
                        <span className="text-slate-700">Chưa nộp</span>
                        <span className="font-semibold text-amber-600">4/18</span>
                      </div>
                    </div>
                  </section>
                ) : null}

                <div className="flex flex-wrap gap-2 pt-2">
                  <LessonBadge status={lesson.lessonStatus} />
                  <HomeworkStatus status={lesson.homeworkStatus} />
                </div>
              </div>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
