"use client";

import { useState } from "react";
import { DEFAULT_BUILDER_QUESTION, type HomeworkQuestionData } from "@/constants/homework";
import PreviewPanel from "./PreviewPanel";
import QuestionEditor from "./QuestionEditor";

type HomeworkBuilderProps = {
  initialQuestions?: HomeworkQuestionData[];
};

function createQuestion(id: number): HomeworkQuestionData {
  return {
    ...DEFAULT_BUILDER_QUESTION,
    id,
    text: DEFAULT_BUILDER_QUESTION.text,
  };
}

export default function HomeworkBuilder({
  initialQuestions,
}: HomeworkBuilderProps) {
  const [lesson, setLesson] = useState("Buổi 12 • Part 5 - Relative Clause");
  const [title, setTitle] = useState("Part 5 - Relative Clause Quiz");
  const [deadline, setDeadline] = useState("2026-06-26");
  const [timeLimit, setTimeLimit] = useState("45");
  const [description, setDescription] = useState(
    "Bài tập luyện Part 5 về mệnh đề quan hệ."
  );
  const [questions, setQuestions] = useState<HomeworkQuestionData[]>(
    initialQuestions ?? [createQuestion(1)]
  );
  const [previewMode, setPreviewMode] = useState(false);
  const [lastSaved, setLastSaved] = useState("2 phút trước");

  const markSaved = () => setLastSaved("vừa xong");

  const updateQuestion = (index: number, updated: HomeworkQuestionData) => {
    markSaved();
    setQuestions((prev) => prev.map((q, i) => (i === index ? updated : q)));
  };

  const addQuestion = () => {
    markSaved();
    const nextId = Math.max(...questions.map((q) => q.id), 0) + 1;
    setQuestions((prev) => [...prev, createQuestion(nextId)]);
  };

  const duplicateQuestion = (index: number) => {
    markSaved();
    const source = questions[index];
    const nextId = Math.max(...questions.map((q) => q.id), 0) + 1;
    setQuestions((prev) => [
      ...prev.slice(0, index + 1),
      { ...source, id: nextId },
      ...prev.slice(index + 1),
    ]);
  };

  const deleteQuestion = (index: number) => {
    if (questions.length <= 1) return;
    markSaved();
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const formattedDeadline = deadline
    ? new Date(deadline).toLocaleDateString("vi-VN") + " • 23:59"
    : "—";

  return (
    <div className="space-y-8">
      {/* Meta form */}
      <div className="soft-card rounded-2xl border border-slate-200 p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-slate-700">Buổi học</label>
            <input
              type="text"
              value={lesson}
              onChange={(e) => {
                markSaved();
                setLesson(e.target.value);
              }}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Tiêu đề bài tập
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                markSaved();
                setTitle(e.target.value);
              }}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Deadline</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => {
                markSaved();
                setDeadline(e.target.value);
              }}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Thời gian làm bài (phút)
            </label>
            <input
              type="number"
              value={timeLimit}
              onChange={(e) => {
                markSaved();
                setTimeLimit(e.target.value);
              }}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Mô tả</label>
            <textarea
              value={description}
              onChange={(e) => {
                markSaved();
                setDescription(e.target.value);
              }}
              rows={2}
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      {/* Preview toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setPreviewMode((v) => !v)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
            previewMode
              ? "bg-blue-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <span
            className={`relative h-5 w-9 rounded-full transition-colors ${
              previewMode ? "bg-blue-400" : "bg-slate-200"
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                previewMode ? "left-4" : "left-0.5"
              }`}
            />
          </span>
          Chế độ xem trước
        </button>

        <p className="text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Đã lưu: {lastSaved}
          </span>
        </p>
      </div>

      {previewMode ? (
        <PreviewPanel
          title={title}
          lesson={lesson}
          deadline={formattedDeadline}
          questions={questions}
        />
      ) : (
        <div className="space-y-5">
          {questions.map((q, i) => (
            <QuestionEditor
              key={q.id}
              question={q}
              index={i}
              onChange={(updated) => updateQuestion(i, updated)}
              onDuplicate={() => duplicateQuestion(i)}
              onDelete={() => deleteQuestion(i)}
              canDelete={questions.length > 1}
            />
          ))}

          <button
            type="button"
            onClick={addQuestion}
            className="w-full rounded-2xl border-2 border-dashed border-slate-200 py-4 text-sm font-medium text-slate-600 transition-colors hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-600"
          >
            + Thêm câu hỏi
          </button>
        </div>
      )}

      {/* Publish */}
      <div className="soft-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 p-5">
        <p className="text-sm text-slate-500">
          {questions.length} câu hỏi • {timeLimit} phút
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Lưu nháp
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-2.5 text-sm font-medium text-blue-700 transition-colors hover:bg-blue-100"
          >
            Xem trước
          </button>
          <button
            type="button"
            className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            Xuất bản bài tập
          </button>
        </div>
      </div>
    </div>
  );
}
