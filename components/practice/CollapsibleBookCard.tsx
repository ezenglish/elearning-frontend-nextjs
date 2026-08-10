"use client";

import { useState } from "react";
import Link from "next/link";
import { ExamBookWithTests, ExamTestInBook, TestHistoryItem } from "@/types/practice";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, HelpCircle, Trophy, ChevronDown, ChevronRight, RotateCcw, History, X, CheckCircle, Timer, ArrowRight, BookOpen, Play, Pencil } from "lucide-react";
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

function HistoryPanel({ history, onClose, bookId, testId }: { 
  history: TestHistoryItem[]; 
  onClose: () => void;
  bookId: string;
  testId: string;
}) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-50 to-gray-50 p-5 mt-3 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-gray-700 flex items-center gap-2">
          <History className="h-4 w-4 text-[#2B59FF]" />
          Lịch sử làm bài
        </h4>
        <Button size="icon" variant="ghost" className="h-7 w-7 rounded-full hover:bg-gray-200/50" onClick={onClose}>
          <X className="h-4 w-4 text-gray-400" />
        </Button>
      </div>
      <div className="space-y-3">
        {history.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Chưa có lịch sử làm bài.</p>
        ) : (
          history.map((item) => (
            <div key={item.attempt_id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100/80">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge className={`text-xs font-medium rounded-full px-3 ${
                      item.status === "completed" 
                        ? "bg-emerald-50 text-emerald-700 border-0" 
                        : "bg-amber-50 text-amber-700 border-0"
                    }`}>
                      {item.status === "completed" ? "Đã nộp bài" : "Đang làm"}
                    </Badge>
                    <span className="text-xs text-gray-400">{getModeLabel(item.mode)}</span>
                  </div>
                  {item.status === "completed" && (
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <div className="flex items-center gap-1.5">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                        <span>{item.correct_answers}/{item.total_questions} đúng</span>
                      </div>
                      {item.score !== undefined && item.score !== null && (
                        <div className="flex items-center gap-1.5">
                          <Trophy className="h-3.5 w-3.5 text-amber-500" />
                          <span className="font-semibold text-amber-600">{item.score} điểm</span>
                        </div>
                      )}
                      {item.time_spent_seconds && (
                        <div className="flex items-center gap-1.5">
                          <Timer className="h-3.5 w-3.5 text-gray-400" />
                          <span>{formatDuration(item.time_spent_seconds)}</span>
                        </div>
                      )}
                    </div>
                  )}
                  {item.submitted_at && (
                    <div className="text-xs text-gray-400">
                      Cập nhật: {formatDateTime(item.submitted_at)}
                    </div>
                  )}
                </div>
                {item.status === "completed" && (
                  <div className="flex items-center gap-2">
                    <Link
                      href={STUDENT_ROUTES.PRACTICE_REVIEW(bookId, testId, item.attempt_id)}
                      className="flex items-center gap-1 text-xs text-[#2B59FF] hover:text-blue-700 font-medium"
                    >
                      Ôn câu sai
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                    <Link
                      href={STUDENT_ROUTES.PRACTICE_REVIEW(bookId, testId, item.attempt_id)}
                      className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 font-medium"
                    >
                      Xem kết quả
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function TestItem({ test, bookId }: { test: ExamTestInBook; bookId: string }) {
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<TestHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const fetchHistory = async () => {
    if (history.length > 0) {
      setShowHistory(true);
      return;
    }
    setLoadingHistory(true);
    try {
      const data = await practiceTestService.getTestHistory(test.id);
      setHistory(data);
      setShowHistory(true);
    } catch (error) {
      console.error("Failed to fetch history:", error);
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
              {(test.bestScore ?? 0) > 0 && (
                <div className="flex items-center gap-1.5">
                  <Trophy className="h-3.5 w-3.5 text-amber-500" />
                  <span className="font-semibold text-amber-600">{test.bestScore}</span>
                </div>
              )}
              {(test.totalAttempts ?? 0) > 0 && (
                <Badge className="bg-blue-50 text-blue-600 border-0 text-xs font-medium rounded-full px-2.5">
                  <RotateCcw className="h-3 w-3 mr-1" />
                  {test.totalAttempts}
                </Badge>
              )}
              {test.hasInProgress && (
                <Badge className="bg-amber-50 text-amber-700 border-0 text-xs font-medium rounded-full px-2.5">
                  Đang làm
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
                onClick={fetchHistory}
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
              defaultTab="mock"
              trigger={
                <Button size="sm" className="rounded-full bg-[#2B59FF] hover:bg-blue-600 px-5 gap-1.5">
                  <Play className="h-3.5 w-3.5" />
                  Thi thử
                </Button>
              }
            />
            <TestModeModal
              bookId={bookId}
              testId={test.id}
              testTitle={`Test ${test.testNo} - ${test.title}`}
              defaultTab="practice"
              trigger={
                <Button size="sm" variant="outline" className="rounded-full px-5 border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-800 gap-1.5">
                  <Pencil className="h-3.5 w-3.5" />
                  Luyện tập
                </Button>
              }
            />
          </div>
        </div>
      </div>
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
