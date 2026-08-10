"use client";

import { useState } from "react";
import { ExamBookWithTests, ExamTestInBook } from "@/types/practice";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, HelpCircle, Trophy, ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { TestModeModal } from "@/components/practice/TestModeModal";

interface CollapsibleBookCardProps {
  book: ExamBookWithTests;
  defaultExpanded?: boolean;
}

function TestItem({ test, bookId }: { test: ExamTestInBook; bookId: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-4 hover:bg-muted/50 transition-colors">
      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-medium">Test {test.testNo}</span>
          {(test.totalAttempts ?? 0) > 0 && (
            <Badge variant="secondary" className="flex items-center gap-1 text-xs">
              <RotateCcw className="h-3 w-3" />
              {test.totalAttempts}
            </Badge>
          )}
          {test.hasInProgress && (
            <Badge variant="outline" className="text-xs text-yellow-600 border-yellow-300">
              Đang làm
            </Badge>
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-1">{test.title}</p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>{test.durationMinutes} phút</span>
          </div>
          <div className="flex items-center gap-1">
            <HelpCircle className="h-3 w-3" />
            <span>{test.totalQuestions} câu</span>
          </div>
          {(test.bestScore ?? 0) > 0 && (
            <div className="flex items-center gap-1">
              <Trophy className="h-3 w-3 text-yellow-500" />
              <span className="font-medium text-yellow-600">{test.bestScore}</span>
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-2 ml-4">
        <TestModeModal
          bookId={bookId}
          testId={test.id}
          testTitle={`Test ${test.testNo} - ${test.title}`}
          defaultTab="mock"
          trigger={<Button size="sm">Thi thử</Button>}
        />
        <TestModeModal
          bookId={bookId}
          testId={test.id}
          testTitle={`Test ${test.testNo} - ${test.title}`}
          defaultTab="practice"
          trigger={<Button size="sm" variant="outline">Luyện tập</Button>}
        />
      </div>
    </div>
  );
}

export function CollapsibleBookCard({ book, defaultExpanded = false }: CollapsibleBookCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <Card className="overflow-hidden">
      {/* Header - Clickable */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          {isExpanded ? (
            <ChevronDown className="h-5 w-5 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
          )}
          <div>
            <h3 className="font-semibold text-lg">{book.title}</h3>
            {book.publisher && (
              <p className="text-sm text-muted-foreground">{book.publisher}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="text-sm">
            {book.totalTests} test{book.totalTests > 1 ? "s" : ""}
          </Badge>
        </div>
      </button>

      {/* Content - Tests List */}
      {isExpanded && (
        <CardContent className="pt-0 pb-4 px-4">
          <div className="space-y-3 mt-2">
            {book.tests.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">
                Bộ đề này chưa có bài test nào.
              </div>
            ) : (
              book.tests.map((test) => (
                <TestItem key={test.id} test={test} bookId={book.id} />
              ))
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
