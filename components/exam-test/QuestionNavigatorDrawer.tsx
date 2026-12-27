"use client";

import { X, CheckCircle, XCircle, MinusCircle } from "lucide-react";
import { useFullscreenModal } from "@/hooks/useFullscreenModal";
import { PartResponse } from "@/types/exam-test";

interface QuestionNavigatorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  parts: PartResponse[];
  currentQuestionId?: string;
  userAnswers: Record<string, string>;
  onQuestionClick: (questionId: string, partNo: number) => void;
  mode: "exam" | "review";
}

export function QuestionNavigatorDrawer({
  isOpen,
  onClose,
  parts,
  currentQuestionId,
  userAnswers,
  onQuestionClick,
  mode,
}: QuestionNavigatorDrawerProps) {
  useFullscreenModal({
    open: isOpen,
    onRequestClose: onClose,
    syncHistory: false,
  });

  if (!isOpen) return null;

  // Build a flat map of question IDs to their sequential numbers
  const questionNumberMap: Record<string, number> = {};
  let questionCounter = 1;
  parts.forEach((part) => {
    part.groups.forEach((group) => {
      group.questions.forEach((q) => {
        questionNumberMap[q.question_id] = questionCounter++;
      });
    });
  });

  // Get question status for review mode
  const getQuestionStatus = (questionId: string, options: { option_id: string; is_correct?: boolean }[]) => {
    const userAnswer = userAnswers[questionId];
    if (!userAnswer) return "unanswered";
    const correctOption = options.find((o) => o.is_correct);
    return userAnswer === correctOption?.option_id ? "correct" : "wrong";
  };

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/30 z-40 transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Danh sách câu hỏi"
        className="fixed right-0 top-0 h-full w-80 max-w-[90vw] bg-white shadow-2xl z-50 flex flex-col animate-slide-in-right"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <h3 className="font-semibold text-gray-900">Danh sách câu hỏi</h3>
          <button
            onClick={onClose}
            aria-label="Đóng danh sách câu hỏi"
            className="flex h-11 w-11 items-center justify-center hover:bg-gray-200 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Legend */}
        <div className="px-4 py-3 border-b border-gray-100 bg-white">
          <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
            <div className="flex items-center gap-1.5">
              <div className="w-4 h-4 rounded bg-blue-500" />
              <span>Hiện tại</span>
            </div>
            {mode === "review" ? (
              <>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-emerald-700" />
                  <span>Đúng</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-red-600" />
                  <span>Sai</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-gray-300" />
                  <span>Chưa trả lời</span>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-emerald-700" />
                  <span>Đã trả lời</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-4 h-4 rounded bg-gray-200 border border-gray-300" />
                  <span>Chưa trả lời</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Question List */}
        <div className="flex-1 overflow-y-auto p-4">
          {parts.map((part) => {
            const partQuestions = part.groups.flatMap((g) => g.questions);

            return (
              <div key={part.part_no} className="mb-6">
                <h4 className="text-sm font-semibold text-gray-700 mb-3 pb-1 border-b border-gray-200">
                  Part {part.part_no} {part.title ? `- ${part.title}` : ""} ({partQuestions.length} câu)
                </h4>
                <div className="grid grid-cols-5 gap-2">
                  {partQuestions.map((q) => {
                    const qNum = questionNumberMap[q.question_id];
                    const isCurrentQuestion = q.question_id === currentQuestionId;

                    let buttonClass = "h-11 w-11 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center ";

                    if (isCurrentQuestion) {
                      buttonClass += "bg-blue-500 text-white ring-2 ring-blue-300";
                    } else if (mode === "review") {
                      const status = getQuestionStatus(q.question_id, q.options);
                      if (status === "correct") {
                        buttonClass += "bg-emerald-700 text-white hover:bg-emerald-800";
                      } else if (status === "wrong") {
                        buttonClass += "bg-red-600 text-white hover:bg-red-700";
                      } else {
                        buttonClass += "bg-gray-200 text-gray-600 hover:bg-gray-300";
                      }
                    } else {
                      const isAnswered = !!userAnswers[q.question_id];
                      if (isAnswered) {
                        buttonClass += "bg-emerald-700 text-white hover:bg-emerald-800";
                      } else {
                        buttonClass += "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200";
                      }
                    }

                    return (
                      <button
                        key={q.question_id}
                        className={buttonClass}
                        onClick={() => {
                          onQuestionClick(q.question_id, part.part_no);
                          onClose();
                        }}
                      >
                        {qNum}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Stats - Review Mode */}
        {mode === "review" && (
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="w-4 h-4" />
                  <span>Đúng</span>
                </div>
                <span className="font-medium">
                  {parts.reduce((acc, part) => {
                    return acc + part.groups.flatMap((g) => g.questions).filter((q) => {
                      const status = getQuestionStatus(q.question_id, q.options);
                      return status === "correct";
                    }).length;
                  }, 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-red-600">
                  <XCircle className="w-4 h-4" />
                  <span>Sai</span>
                </div>
                <span className="font-medium">
                  {parts.reduce((acc, part) => {
                    return acc + part.groups.flatMap((g) => g.questions).filter((q) => {
                      const status = getQuestionStatus(q.question_id, q.options);
                      return status === "wrong";
                    }).length;
                  }, 0)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-gray-500">
                  <MinusCircle className="w-4 h-4" />
                  <span>Chưa trả lời</span>
                </div>
                <span className="font-medium">
                  {parts.reduce((acc, part) => {
                    return acc + part.groups.flatMap((g) => g.questions).filter((q) => !userAnswers[q.question_id]).length;
                  }, 0)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in-right {
          animation: slideInRight 0.2s ease-out;
        }
      `}</style>
    </>
  );
}

