"use client";

import { useEffect, useRef } from "react";
import { Flag, X } from "lucide-react";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { answerStatus, type RoomGroup } from "@/lib/exam-room";

interface QuestionNavigatorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  groups: RoomGroup[];
  currentGroupId?: string;
  userAnswers: Record<string, string>;
  /** Questions marked to look at again. Leave out where flags are not used. */
  flagged?: string[];
  onGroupClick: (groupIndex: number) => void;
  /** Colour answers right or wrong, instead of only answered or blank. */
  showResult: boolean;
  /** Blank answers count as skipped once the test is over. */
  finished?: boolean;
}

const TONES = {
  current: "bg-primary text-white",
  answered: "bg-slate-700 text-white",
  correct: "bg-emerald-700 text-white",
  wrong: "bg-red-600 text-white",
  blank: "border border-border bg-slate-100 text-slate-700",
};

export function QuestionNavigatorDrawer({
  isOpen,
  onClose,
  groups,
  currentGroupId,
  userAnswers,
  flagged,
  onGroupClick,
  showResult,
  finished = false,
}: QuestionNavigatorDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useFullscreenModal({ open: isOpen, onRequestClose: onClose, syncHistory: false });
  useEffect(() => {
    if (isOpen) closeRef.current?.focus();
  }, [isOpen]);

  if (!isOpen) return null;

  const parts = [...new Set(groups.map((group) => group.part_no))];
  const legend: { label: string; tone: string }[] = [
    { label: "Đang xem", tone: TONES.current },
    ...(showResult
      ? [
          { label: "Đúng", tone: TONES.correct },
          { label: "Sai", tone: TONES.wrong },
        ]
      : [{ label: "Đã trả lời", tone: TONES.answered }]),
    { label: finished ? "Bỏ qua" : "Chưa trả lời", tone: TONES.blank },
  ];

  return (
    <>
      <div className="fixed inset-0 z-40 bg-slate-900/40" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Danh sách câu hỏi"
        className="fixed right-0 top-0 z-50 flex h-full w-80 max-w-[90vw] flex-col bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-2">
          <h3 className="font-semibold text-slate-900">Danh sách câu hỏi</h3>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng danh sách câu hỏi"
            className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-slate-100"
          >
            <X className="h-5 w-5 text-slate-600" aria-hidden="true" />
          </button>
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-2 border-b border-border px-4 py-3 text-sm text-slate-600">
          {legend.map(({ label, tone }) => (
            <li key={label} className="flex items-center gap-1.5">
              <span className={`h-4 w-4 rounded ${tone}`} aria-hidden="true" />
              {label}
            </li>
          ))}
          {flagged && (
            <li className="flex items-center gap-1.5">
              <Flag className="h-4 w-4 fill-amber-400 text-amber-700" aria-hidden="true" />
              Đánh dấu xem lại
            </li>
          )}
        </ul>

        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          {parts.map((partNo) => {
            const count = groups
              .filter((group) => group.part_no === partNo)
              .reduce((sum, group) => sum + group.questions.length, 0);
            return (
              <div key={partNo}>
                <h4 className="mb-3 border-b border-border pb-1 text-sm font-semibold text-slate-700">
                  Part {partNo} ({count} câu)
                </h4>
                <div className="grid grid-cols-5 gap-2">
                  {groups.map((group, groupIndex) =>
                    group.part_no !== partNo
                      ? null
                      : group.questions.map((question) => {
                          const status = answerStatus(question, userAnswers);
                          const tone =
                            group.group_id === currentGroupId
                              ? "current"
                              : status === "skipped"
                                ? "blank"
                                : showResult
                                  ? status
                                  : "answered";
                          const isFlagged = flagged?.includes(question.question_id);
                          return (
                            <button
                              key={question.question_id}
                              type="button"
                              aria-label={`Câu ${question.question_no}${isFlagged ? ", đã đánh dấu" : ""}`}
                              className={`relative flex h-11 w-11 items-center justify-center rounded-lg text-sm font-semibold hover:opacity-85 ${TONES[tone]}`}
                              onClick={() => {
                                onGroupClick(groupIndex);
                                onClose();
                              }}
                            >
                              {question.question_no}
                              {isFlagged && (
                                <Flag
                                  className="absolute -right-1 -top-1 h-4 w-4 fill-amber-400 text-amber-700"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
