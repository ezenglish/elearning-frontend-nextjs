"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  Clock,
  HelpCircle,
  History,
  Pencil,
  Play,
  RotateCcw,
  Timer,
  Trash2,
  Trophy,
  X,
} from "lucide-react";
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
    <div key={item.attempt_id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100/80">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge className={`text-xs font-medium rounded-full px-3 ${item.status === "completed" || item.status === "auto_submitted" ? "bg-emerald-50 text-emerald-700 border-0" : item.status === "abandoned" ? "bg-gray-50 text-gray-600 border-0" : "bg-amber-50 text-amber-700 border-0"}`}>
              {getStatusLabel(item.status)}
            </Badge>
            <span className="text-sm text-slate-600">{getAttemptLabel(item.mode, item.selected_parts, item.skill_name)}</span>
          </div>
          {(item.status === "completed" || item.status === "auto_submitted") && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
              {isExamMode(item.mode) && (
                <span className="flex items-center gap-1.5"><HelpCircle className="h-3.5 w-3.5 text-slate-500" />{item.total_correct ?? 0}/{questionsInParts(item.selected_parts)} câu</span>
              )}
              <span className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-emerald-500" />{item.total_correct ?? 0} đúng</span>
              {item.score !== undefined && item.score !== null && <span className="flex items-center gap-1.5 font-semibold text-amber-800"><Trophy className="h-3.5 w-3.5 text-amber-500" />{item.score} điểm</span>}
              {!!item.time_spent_seconds && <span className="flex items-center gap-1.5"><Timer className="h-3.5 w-3.5 text-slate-500" />{formatDuration(item.time_spent_seconds)}</span>}
            </div>
          )}
          {(item.submitted_at || item.started_at) && <div className="text-xs text-slate-500">Cập nhật: {formatDateTime(item.submitted_at || item.started_at!)}</div>}
        </div>
        <div className="flex items-center gap-2">
          {item.status === "in_progress" ? (
            <Link href={isExamMode(item.mode) ? STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, item.attempt_id) : STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, item.attempt_id)} className="flex items-center gap-1 min-h-9 text-sm font-semibold text-primary-hover">Tiếp tục<ArrowRight className="h-3 w-3" /></Link>
          ) : (
            <>
              {(item.status === "completed" || item.status === "auto_submitted") && (
                <Link href={STUDENT_ROUTES.PRACTICE_MOCK_RESULT(bookId, testId, item.attempt_id)} className="flex items-center gap-1 min-h-9 text-sm font-semibold text-primary-hover">Xem kết quả<ArrowRight className="h-3 w-3" /></Link>
              )}
              <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50 hover:text-red-800" onClick={() => handleDeleteItem(item)}>
                <Trash2 className="h-3.5 w-3.5 mr-1" />Xóa
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl mt-3 border border-border bg-slate-50 p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-gray-700 flex items-center gap-2"><History className="h-4 w-4 text-primary" />Lịch sử làm bài</h4>
        <Button size="icon" variant="ghost" aria-label="Đóng lịch sử" className="h-9 w-9" onClick={onClose}><X className="h-4 w-4 text-slate-500" /></Button>
      </div>
      {openWrongCount > 0 && (
        <Button
          variant="outline"
          className="mb-4 h-11 w-full sm:w-auto"
          disabled={opening}
          onClick={() => open({ bookId, testId }, { mode: "retry_wrong" })}
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Làm lại câu sai ({openWrongCount})
        </Button>
      )}
      {items.length === 0 ? <p className="text-sm text-slate-500 text-center py-4">Chưa có lịch sử làm bài.</p> : (
        <div className="space-y-3">
          {active.length > 0 && <div className="text-xs font-bold text-slate-500 ">Đang làm</div>}
          {active.map(renderItem)}
          {past.length > 0 && <div className="text-xs font-bold text-slate-500 pt-2">Lịch sử</div>}
          {past.map(renderItem)}
        </div>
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
    <div className="space-y-2">
      <div className="rounded-xl border border-border bg-white p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-primary-light flex items-center justify-center">
                <span className="font-bold text-primary">{test.testNo}</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">Test {test.testNo}</h4>
                <p className="text-sm text-slate-500 line-clamp-1">{test.title}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                <span>{test.durationMinutes} phút</span>
              </div>
              <div className="flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5" />
                <span>{test.totalQuestions} câu</span>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600">
              {attempts.length > 0 ? (
                <Badge className="border-0 bg-amber-50 text-amber-800">Đang làm dở</Badge>
              ) : attemptCount === 0 ? (
                <Badge variant="secondary">Chưa làm</Badge>
              ) : null}
              {attemptCount > 0 && <span>Đã làm {attemptCount} lần</span>}
              {bestScore > 0 && (
                <span className="flex items-center gap-1.5 font-semibold text-amber-800">
                  <Trophy className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                  Điểm cao nhất {bestScore}
                </span>
              )}
              {openWrongCount > 0 && (
                <span className="font-semibold text-red-700">Còn {openWrongCount} câu sai</span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(attemptCount > 0 || attempts.length > 0) && (
              <Button
                size="sm"
                variant="ghost"
                className="h-11"
                aria-expanded={showHistory}
                onClick={() => (showHistory ? setShowHistory(false) : fetchHistory())}
                disabled={loadingHistory}
              >
                <History className="h-4 w-4" aria-hidden="true" />
                Lịch sử
              </Button>
            )}
            <TestModeModal
              bookId={bookId}
              testId={test.id}
              testTitle={`Test ${test.testNo} - ${test.title}`}
              defaultTab="exam"
              activeAttempts={test.activeAttempts}
              trigger={
                <Button size="sm" className="h-11 flex-1 sm:flex-none">
                  <Play className="h-3.5 w-3.5" />
                  {activeExam ? "Tiếp tục thi" : "Thi thử"}
                </Button>
              }
            />
            <TestModeModal
              bookId={bookId}
              testId={test.id}
              testTitle={`Test ${test.testNo} - ${test.title}`}
              defaultTab="practice"
              activeAttempts={test.activeAttempts}
              trigger={
                <Button size="sm" variant="outline" className="h-11 flex-1 sm:flex-none">
                  <Pencil className="h-3.5 w-3.5" />
                  {activePractice ? "Tiếp tục luyện tập" : "Luyện tập"}
                </Button>
              }
            />
          </div>
        </div>
      </div>
      {historyError ? (
        <div
          role="alert"
          className="mt-2 flex flex-col items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{historyError}</span>
          <button
            type="button"
            onClick={() => fetchHistory(true)}
            disabled={loadingHistory}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1 font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
          >
            Thử lại
          </button>
        </div>
      ) : null}
      {showHistory && <HistoryPanel history={history} onClose={() => setShowHistory(false)} bookId={bookId} testId={test.id} openWrongCount={openWrongCount} />}
    </div>
  );
}

