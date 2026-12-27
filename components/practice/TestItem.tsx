"use client";

import { useState } from "react";
import Link from "next/link";
import { History, RotateCcw, Trash2, X } from "lucide-react";
import { TestModeModal } from "@/components/practice/TestModeModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useOpenAttempt } from "@/hooks/practice/useOpenAttempt";
import { getApiErrorMessage } from "@/lib/api-error";
import { formatDateTime, formatDuration, getAttemptLabel, isExamMode, questionsInParts } from "@/lib/attempt-label";
import { notify } from "@/lib/notify";
import { practiceTestService } from "@/services/practice-test.service";
import type { ActiveAttempt, TestHistoryItem } from "@/types/practice";

function getStatusLabel(status: string): string {
  switch (status) {
    case "in_progress": return "Đang làm";
    case "completed": return "Hoàn thành";
    case "auto_submitted": return "Tự động nộp";
    case "abandoned": return "Đã bỏ";
    default: return status;
  }
}

const isDone = (item: TestHistoryItem) => item.status === "completed" || item.status === "auto_submitted";

/** What a test card needs; both test lists of the API carry it. */
export interface TestCard {
  id: string;
  title: string;
  testNo: number;
  durationMinutes: number;
  totalQuestions: number;
  bestScore?: number;
  userAttemptCount?: number;
  openWrongCount?: number;
  activeAttempts?: ActiveAttempt[];
}

function HistoryPanel({ history, onClose, bookId, testId, openWrongCount }: {
  history: TestHistoryItem[];
  onClose: () => void;
  bookId: string;
  testId: string;
  openWrongCount: number;
}) {
  const confirm = useConfirm();
  const { open, opening } = useOpenAttempt();
  const [items, setItems] = useState(history);
  const active = items.filter((item) => item.status === "in_progress");
  const past = items.filter((item) => item.status !== "in_progress");

  const handleDeleteItem = async (item: TestHistoryItem) => {
    const confirmed = await confirm({
      title: "Xóa lịch sử làm bài?",
      description:
        "Bạn có chắc muốn xóa lịch sử làm bài này? Nếu xóa, kết quả của lần làm bài này sẽ không còn hiển thị trong lịch sử.",
      confirmLabel: "Xóa lịch sử",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;

    try {
      await practiceTestService.deleteAttemptHistory(item.attempt_id);
      setItems((prev) => prev.filter((row) => row.attempt_id !== item.attempt_id));
      notify.success("Đã xóa lịch sử làm bài.");
    } catch (err) {
      console.error("Failed to delete attempt history:", err);
      notify.error(
        getApiErrorMessage(err, "Không thể xóa lịch sử làm bài. Vui lòng thử lại.")
      );
    }
  };

  const renderItem = (item: TestHistoryItem) => (
    <li key={item.attempt_id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
          {getAttemptLabel(item.mode, item.selected_parts, item.skill_name)}
          {isDone(item) ? null : (
            <Badge className={`border-0 ${item.status === "abandoned" ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-800"}`}>
              {getStatusLabel(item.status)}
            </Badge>
          )}
        </p>
        <p className="text-sm text-slate-600">
          {[
            item.submitted_at || item.started_at ? formatDateTime(item.submitted_at || item.started_at!) : "",
            isDone(item) && item.score !== undefined && item.score !== null ? `${item.score} điểm` : "",
            isDone(item)
              ? `đúng ${item.total_correct ?? 0}${isExamMode(item.mode) ? `/${questionsInParts(item.selected_parts)}` : ""} câu`
              : "",
            isDone(item) && item.time_spent_seconds ? formatDuration(item.time_spent_seconds) : "",
          ]
            .filter(Boolean)
            .join(", ")}
        </p>
      </div>
      <div className="flex items-center gap-2">
        {item.status === "in_progress" ? (
          <Link
            href={
              isExamMode(item.mode)
                ? STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, item.attempt_id)
                : STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, item.attempt_id)
            }
            className="ui-btn ui-btn-primary ui-btn-sm"
          >
            Tiếp tục
          </Link>
        ) : (
          <>
            {isDone(item) ? (
              <Link
                href={STUDENT_ROUTES.PRACTICE_MOCK_RESULT(bookId, testId, item.attempt_id)}
                className="ui-btn ui-btn-outline ui-btn-sm"
              >
                Xem kết quả
              </Link>
            ) : null}
            <button
              type="button"
              aria-label="Xóa lần làm này"
              onClick={() => handleDeleteItem(item)}
              className="ui-btn ui-btn-ghost ui-btn-icon hover:text-red-700"
            >
              <Trash2 className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </li>
  );

  return (
    <div className="mt-4 rounded-xl bg-slate-50 p-4 sm:px-5">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-semibold text-slate-900">Lịch sử làm bài</h4>
        <button type="button" aria-label="Đóng lịch sử" onClick={onClose} className="ui-btn ui-btn-ghost ui-btn-icon">
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {openWrongCount > 0 && (
        <Button
          variant="outline"
          size="sm"
          className="mt-2 w-full sm:w-auto"
          disabled={opening}
          onClick={() => open({ bookId, testId }, { mode: "retry_wrong" })}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Làm lại câu sai ({openWrongCount})
        </Button>
      )}
      {items.length === 0 ? (
        <p className="py-3 text-slate-600">Chưa có lịch sử làm bài.</p>
      ) : (
        <ul className="mt-1 divide-y divide-border">{[...active, ...past].map(renderItem)}</ul>
      )}
    </div>
  );
}

export function TestItem({ test, bookId }: { test: TestCard; bookId: string }) {
  const attempts = test.activeAttempts ?? [];
  const activeExam = attempts.find((attempt) => attempt.mode === "exam");
  const activePractice = attempts.find((attempt) => attempt.mode === "practice");
  const attemptCount = test.userAttemptCount ?? 0;
  const bestScore = test.bestScore ?? 0;
  const openWrongCount = test.openWrongCount ?? 0;
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<TestHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState("");
  const [historyLoaded, setHistoryLoaded] = useState(false);

  const fetchHistory = async (force = false) => {
    if (historyLoaded && !force && history.length > 0) {
      setShowHistory(true);
      return;
    }
    setLoadingHistory(true);
    setHistoryError("");
    try {
      const data = await practiceTestService.getTestHistory(test.id);
      setHistory(data);
      setHistoryLoaded(true);
      setShowHistory(true);
    } catch (error) {
      console.error("Failed to fetch history:", error);
      setHistoryError(
        getApiErrorMessage(error, "Không thể tải lịch sử làm bài. Vui lòng thử lại.")
      );
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="py-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light font-semibold text-primary-hover">
            {test.testNo}
          </span>
          <div className="min-w-0">
            <h3 className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
              {test.title || `Test ${test.testNo}`}
              {attempts.length > 0 ? (
                <Badge className="border-0 bg-amber-100 text-amber-800">Đang làm dở</Badge>
              ) : bestScore > 0 ? (
                <Badge>Cao nhất {bestScore} điểm</Badge>
              ) : attemptCount === 0 ? (
                <Badge variant="secondary">Chưa làm</Badge>
              ) : null}
            </h3>
            <p className="text-sm text-slate-600">
              {test.durationMinutes} phút, {test.totalQuestions} câu
              {attemptCount > 0 ? `. Đã làm ${attemptCount} lần` : ""}
              {openWrongCount > 0 ? `, còn ${openWrongCount} câu sai` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
            <TestModeModal
              bookId={bookId}
              testId={test.id}
              testTitle={test.title || `Test ${test.testNo}`}
              defaultTab="exam"
              activeAttempts={test.activeAttempts}
              trigger={
                <Button size="sm" className="flex-1 sm:flex-none">
                  {activeExam ? "Tiếp tục thi" : "Thi thử"}
                </Button>
              }
            />
            <TestModeModal
              bookId={bookId}
              testId={test.id}
              testTitle={test.title || `Test ${test.testNo}`}
              defaultTab="practice"
              activeAttempts={test.activeAttempts}
              trigger={
                <Button size="sm" variant="outline" className="flex-1 sm:flex-none">
                  {activePractice ? "Tiếp tục luyện tập" : "Luyện tập"}
                </Button>
              }
            />
            {attemptCount > 0 || attempts.length > 0 ? (
              <Button
                size="sm"
                variant="ghost"
                aria-expanded={showHistory}
                onClick={() => (showHistory ? setShowHistory(false) : fetchHistory())}
                disabled={loadingHistory}
              >
                <History className="h-4 w-4" aria-hidden="true" />
                Lịch sử
              </Button>
            ) : null}
        </div>
      </div>
      {historyError ? (
        <div role="alert" className="mt-3 flex flex-wrap items-center gap-3 text-sm text-red-700">
          {historyError}
          <Button size="sm" variant="outline" onClick={() => fetchHistory(true)} disabled={loadingHistory}>
            Thử lại
          </Button>
        </div>
      ) : null}
      {showHistory && <HistoryPanel history={history} onClose={() => setShowHistory(false)} bookId={bookId} testId={test.id} openWrongCount={openWrongCount} />}
    </div>
  );
}

