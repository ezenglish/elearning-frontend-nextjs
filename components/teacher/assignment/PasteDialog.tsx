"use client";

import { useMemo, useState } from "react";
import { ClipboardPaste } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/modal";
import { parsePastedQuestions, type PastedQuestion } from "@/lib/homework";

const MAX_QUESTIONS = 100;
const EXAMPLE = `1. What are the speakers discussing?
A. A delivery
B. A schedule
C. A contract
D. A budget
Đáp án: B`;

export default function PasteDialog({
  onAdd,
  onClose,
}: {
  /** Resolves to false when the questions could not be saved. */
  onAdd: (questions: PastedQuestion[]) => Promise<boolean>;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const questions = useMemo(() => parsePastedQuestions(text), [text]);
  const tooMany = questions.length > MAX_QUESTIONS;

  return (
    <Modal
      title="Dán nhiều câu"
      description="Mỗi câu gồm nội dung, các đáp án và dòng “Đáp án: B”. Dán bảng Excel thì mỗi câu một dòng."
      icon={ClipboardPaste}
      width={800}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Hủy</Button>
          <Button
            disabled={busy || !questions.length || tooMany}
            onClick={async () => {
              setBusy(true);
              if (await onAdd(questions)) onClose();
              else setBusy(false);
            }}
          >
            {busy ? "Đang thêm..." : questions.length ? `Thêm ${questions.length} câu` : "Thêm câu"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-slate-900">Nội dung dán vào</span>
          <textarea
            autoFocus
            className="ui-field h-60 md:h-96"
            value={text}
            placeholder={EXAMPLE}
            onChange={(event) => setText(event.target.value)}
          />
        </label>
        <div className="min-w-0">
          <p role="status" className="mb-1.5 text-sm font-semibold text-slate-900">
            {tooMany
              ? `Đọc được ${questions.length} câu, mỗi lần chỉ thêm tối đa ${MAX_QUESTIONS} câu`
              : questions.length
                ? `Đọc được ${questions.length} câu`
                : "Câu đọc được sẽ hiện ở đây"}
          </p>
          <ol className="space-y-3 md:max-h-96 md:overflow-y-auto">
            {questions.map((question, index) => {
              const correct = question.options.find((option) => option.label === question.correct);
              const problem = question.options.length < 2 ? "Thiếu đáp án" : correct ? "" : "Chưa có đáp án đúng";
              return (
                <li key={index} className="rounded-2xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">Câu {index + 1}</span>
                    <span className={`ui-badge ${problem ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>
                      {problem || "Đủ"}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-line break-words text-slate-800">{question.text}</p>
                  <p className={`mt-1 text-sm ${correct ? "text-green-800" : "text-slate-600"}`}>
                    {correct
                      ? `Đáp án đúng: ${correct.label}. ${correct.text}`
                      : `${question.options.length} đáp án. Vẫn thêm được, bạn chọn đáp án đúng sau.`}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </Modal>
  );
}
