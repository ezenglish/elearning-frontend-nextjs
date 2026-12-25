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
  if (isFull) return "Full Test";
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
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge className={`text-xs font-medium rounded-full px-3 ${item.status === "completed" || item.status === "auto_submitted" ? "bg-emerald-50 text-emerald-700 border-0" : item.status === "abandoned" ? "bg-gray-50 text-gray-600 border-0" : "bg-amber-50 text-amber-700 border-0"}`}>
              {getStatusLabel(item.status)}
            </Badge>
            <span className="text-xs text-gray-400">{isExamMode(item.mode) ? getAttemptScopeLabel(item.selected_parts) : getModeLabel(item.mode)}</span>
          </div>
          {(item.status === "completed" || item.status === "auto_submitted") && (
            <div className="flex items-center gap-4 text-xs text-gray-500">
              {isExamMode(item.mode) && (
                <span className="flex items-center gap-1.5"><HelpCircle className="h-3.5 w-3.5 text-gray-400" />{item.total_correct ?? 0}/{totalQuestionsForParts(item.selected_parts)} câu</span>
              )}
              <span className="flex items-center gap-1.5"><CheckCircle className="h-3.5 w-3.5 text-emerald-500" />{item.total_correct ?? 0} đúng</span>
              {item.score !== undefined && item.score !== null && <span className="flex items-center gap-1.5 font-semibold text-amber-600"><Trophy className="h-3.5 w-3.5 text-amber-500" />{item.score} điểm</span>}
              {item.time_spent_seconds && <span className="flex items-center gap-1.5"><Timer className="h-3.5 w-3.5 text-gray-400" />{formatDuration(item.time_spent_seconds)}</span>}
            </div>
          )}
          {(item.submitted_at || item.started_at) && <div className="text-xs text-gray-400">Cập nhật: {formatDateTime(item.submitted_at || item.started_at!)}</div>}
        </div>
        <div className="flex items-center gap-2">
          {item.status === "in_progress" ? (
            <Link href={item.mode === "practice" ? STUDENT_ROUTES.PRACTICE_SESSION(bookId, testId, item.attempt_id) : STUDENT_ROUTES.PRACTICE_MOCK_SESSION(bookId, testId, item.attempt_id)} className="flex items-center gap-1 text-xs text-[#2B59FF] hover:text-blue-700 font-medium">Tiếp tục<ArrowRight className="h-3 w-3" /></Link>
          ) : (
            <>
              {(item.status === "completed" || item.status === "auto_submitted") && (
                <Link href={STUDENT_ROUTES.PRACTICE_REVIEW(bookId, testId, item.attempt_id)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 font-medium">Xem kết quả<ArrowRight className="h-3 w-3" /></Link>
              )}
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDeleteItem(item)}>
                <Trash2 className="h-3.5 w-3.5 mr-1" />Xóa
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-gray-50 p-5 mt-3 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-gray-700 flex items-center gap-2"><History className="h-4 w-4 text-[#2B59FF]" />Lịch sử làm bài</h4>
        <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full hover:bg-gray-200/50" onClick={onClose}><X className="h-4 w-4 text-gray-400" /></Button>
      </div>
      {items.length === 0 ? <p className="text-sm text-gray-400 text-center py-4">Chưa có lịch sử làm bài.</p> : (
        <div className="space-y-3">
          {active.length > 0 && <div className="text-xs font-bold text-gray-400 uppercase">Đang làm</div>}
          {active.map(renderItem)}
          {past.length > 0 && <div className="text-xs font-bold text-gray-400 uppercase pt-2">Lịch sử</div>}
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
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100/80 hover:shadow-md hover:border-gray-200/80 transition-all duration-200">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
                <span className="font-bold text-[#2B59FF]">{test.testNo}</span>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800">Test {test.testNo}</h4>
                <p className="text-sm text-gray-400 line-clamp-1">{test.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-400 ml-13 pl-0.5">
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
                  <span className="font-semibold text-amber-600">Điểm cao nhất: {test.bestScore}</span>
                </div>
              )}
              {(test.activeExamAttempt || test.activePracticeAttempt) && (
                <Badge className="bg-amber-50 text-amber-700 border-0 text-xs font-medium rounded-full px-2.5">
                  Đang làm dở
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 ml-4">
            {(test.totalAttempts ?? 0) > 0 && (
              <Button
                size="icon"
                variant="ghost"
                className="h-9 w-9 rounded-xl hover:bg-gray-100"
                onClick={() => fetchHistory()}
                disabled={loadingHistory}
                title="Xem lịch sử làm bài"
              >
                <History className="h-4 w-4 text-gray-400" />
              </Button>
            )}
            <TestModeModal
              bookId={bookId}
              testId={test.id}
              testTitle={`Test ${test.testNo} - ${test.title}`}
              defaultTab="exam"
              activeExamAttempt={test.activeExamAttempt}
              activePracticeAttempt={test.activePracticeAttempt}
              trigger={
                <Button size="sm" className="rounded-full bg-[#2B59FF] hover:bg-blue-600 px-5 gap-1.5">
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
              activeExamAttempt={test.activeExamAttempt}
              activePracticeAttempt={test.activePracticeAttempt}
              trigger={
                <Button size="sm" variant="outline" className="rounded-full px-5 border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-800 gap-1.5">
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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
      {/* Header - Clickable */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-5 hover:bg-gray-50/50 transition-colors text-left"
      >
        <div className="flex items-center gap-4">
          <div className={`h-11 w-11 rounded-xl flex items-center justify-center transition-colors ${
            isExpanded 
              ? "bg-[#2B59FF] text-white" 
              : "bg-gradient-to-br from-blue-50 to-indigo-50 text-[#2B59FF]"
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
              <p className="text-sm text-gray-400">{book.publisher}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-blue-50 text-[#2B59FF] border-0 font-medium rounded-full px-4">
            {book.totalTests} test{book.totalTests > 1 ? "s" : ""}
          </Badge>
        </div>
      </button>

      {/* Content - Tests List */}
      {isExpanded && (
        <div className="px-5 pb-5 pt-2">
          <div className="h-px bg-gray-100 mb-4" />
          <div className="space-y-3">
            {book.tests.length === 0 ? (
              <div className="text-center text-gray-400 py-8">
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
