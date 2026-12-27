"use client";

import { useState } from "react";
import Link from "next/link";
import { ExamBookWithTests, ExamTestInBook, TestHistoryItem } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, HelpCircle, Trophy, ChevronDown, ChevronRight, RotateCcw, History, X, CheckCircle, Timer, ArrowRight, BookOpen, Play, Pencil, Trash2 } from "lucide-react";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { TestModeModal } from "@/components/practice/TestModeModal";
import { practiceTestService } from "@/services/practice-test.service";
import { STUDENT_ROUTES } from "@/constants/routes";

interface CollapsibleBookCardProps {
  book: ExamBookWithTests;
  defaultExpanded?: boolean;
}

function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
  });
}

function getModeLabel(mode: string): string {
  switch (mode) {
    case "mock":
    case "exam":
      return "Thi thử";
    case "practice":
      return "Luyện tập";
    case "retry_wrong":
      return "Ôn câu sai";
    default:
      return mode;
  }
}

// Fixed TOEIC part question counts (verified against assignment schema).
// Used to render history scope without an extra backend round-trip.
const PART_QUESTION_COUNTS: Record<number, number> = {
  1: 6,
  2: 25,
  3: 39,
  4: 30,
  5: 30,
  6: 16,
  7: 54,
};
const FULL_PARTS = [1, 2, 3, 4, 5, 6, 7];

function totalQuestionsForParts(parts: number[] | null | undefined): number {
  const effective = parts && parts.length > 0 ? parts : FULL_PARTS;
  let total = 0;
  for (const p of effective) total += PART_QUESTION_COUNTS[p] ?? 0;
  return total;
}

function getAttemptScopeLabel(selectedParts: number[] | null | undefined): string {
  const parts = selectedParts && selectedParts.length > 0 ? [...selectedParts].sort((a, b) => a - b) : FULL_PARTS;
  const isFull = parts.length === FULL_PARTS.length && FULL_PARTS.every((p) => parts.includes(p));
  if (isFull) return "Thi đủ 7 part";
  const isListening = parts.length === 4 && [1, 2, 3, 4].every((p) => parts.includes(p));
  if (isListening) return "Thi Listening";
  const isReading = parts.length === 3 && [5, 6, 7].every((p) => parts.includes(p));
  if (isReading) return "Thi Reading";
  return `Thi Part ${parts.join(", ")}`;
}

function isExamMode(mode: string): boolean {
  return mode === "exam" || mode === "mock";
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "in_progress": return "Đang làm";
    case "completed": return "Hoàn thành";
    case "auto_submitted": return "Tự động nộp";
    case "abandoned": return "Đã bỏ";
    default: return status;
  }
}

function HistoryPanel({ history, onClose, bookId, testId }: { 
  history: TestHistoryItem[]; 
  onClose: () => void;
  bookId: string;
  testId: string;
}) {
  const confirm = useConfirm();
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
            <span className="text-xs text-slate-500">{isExamMode(item.mode) ? getAttemptScopeLabel(item.selected_parts) : getModeLabel(item.mode)}</span>
          </div>
          {(item.status === "completed" || item.status === "auto_submitted") && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600">
              {isExamMode(item.mode) && (
                <span className="flex items-center gap-1.5"><HelpCircle className="h-3.5 w-3.5 text-slate-500" />{item.total_correct ?? 0}/{totalQuestionsForParts(item.selected_parts)} câu</span>
              )}
              <span className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-emerald-500" />{item.total_correct ?? 0} đúng</span>
              {item.score !== undefined && item.score !== null && <span className="flex items-center gap-1.5 font-semibold text-amber-800"><Trophy className="h-3.5 w-3.5 text-amber-500" />{item.score} điểm</span>}
              {item.time_spent_seconds && <span className="flex items-center gap-1.5"><Timer className="h-3.5 w-3.5 text-slate-500" />{formatDuration(item.time_spent_seconds)}</span>}
            </div>
          )}
          {(item.submitted_at || item.started_at) && <div className="text-xs text-slate-500">Cập nhật: {formatDateTime(item.submitted_at || item.started_at!)}</div>}
        </div>
        <div className="flex items-center gap-2">
          {item.status === "in_progress" ? (
            <Link href={item.mode === "practice" ? STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, item.attempt_id) : STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, item.attempt_id)} className="flex items-center gap-1 min-h-9 text-sm font-semibold text-primary-hover">Tiếp tục<ArrowRight className="h-3 w-3" /></Link>
          ) : (
            <>
              {(item.status === "completed" || item.status === "auto_submitted") && (
                <Link href={STUDENT_ROUTES.PRACTICE_REVIEW(bookId, testId, item.attempt_id)} className="flex items-center gap-1 min-h-9 text-sm font-semibold text-primary-hover">Xem kết quả<ArrowRight className="h-3 w-3" /></Link>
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

function TestItem({ test, bookId }: { test: ExamTestInBook; bookId: string }) {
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
              {test.userAttemptCount > 0 && (
                <div className="flex items-center gap-1.5 text-gray-500">
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Bạn đã làm: {test.userAttemptCount} lần</span>
                </div>
              )}
              {test.bestScore > 0 && (
                <div className="flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  <span className="font-semibold text-amber-800">Điểm cao nhất: {test.bestScore}</span>
                </div>
              )}
              {(test.activeExamAttempt || test.activePracticeAttempt) && (
                <Badge className="bg-amber-50 text-amber-700 border-0 text-xs font-medium rounded-full px-2.5">
                  Đang làm dở
                </Badge>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(test.totalAttempts ?? 0) > 0 && (
              <Button
                size="icon"
                variant="ghost"
                className="h-11 w-11"
                aria-label={`Xem lịch sử làm bài Test ${test.testNo}`}
                onClick={() => fetchHistory()}
                disabled={loadingHistory}
                title="Xem lịch sử làm bài"
              >
                <History className="h-4 w-4 text-slate-500" />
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
                  {test.activeExamAttempt ? "Tiếp tục thi" : "Thi thử"}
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
                  {test.activePracticeAttempt ? "Tiếp tục luyện tập" : "Luyện tập"}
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
      {showHistory && <HistoryPanel history={history} onClose={() => setShowHistory(false)} bookId={bookId} testId={test.id} />}
    </div>
  );
}

export function CollapsibleBookCard({ book, defaultExpanded = false }: CollapsibleBookCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className="soft-card overflow-hidden">
      {/* Header - Clickable */}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50/50 transition-colors text-left"
      >
        <div className="flex items-center gap-4">
          <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-colors ${
            isExpanded 
              ? "bg-primary text-white" 
              : "bg-primary-light text-primary-hover"
          }`}>
            {isExpanded ? (
              <ChevronDown className="h-5 w-5" />
            ) : (
              <ChevronRight className="h-5 w-5" />
            )}
          </div>
          <div>
            <h3 className="font-semibold text-lg text-gray-800">{book.title}</h3>
            {book.publisher && (
              <p className="text-sm text-slate-500">{book.publisher}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge>
            {book.totalTests} đề
          </Badge>
        </div>
      </button>

      {/* Content - Tests List */}
      {isExpanded && (
        <div className="px-4 pb-4 sm:px-5 sm:pb-5">
          <div className="space-y-3">
            {book.tests.length === 0 ? (
              <div className="text-center text-slate-500 py-8">
                <BookOpen className="h-10 w-10 mx-auto mb-3 text-gray-200" />
                <p>Bộ đề này chưa có bài test nào.</p>
              </div>
            ) : (
              book.tests.map((test) => (
                <TestItem key={test.id} test={test} bookId={book.id} />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
