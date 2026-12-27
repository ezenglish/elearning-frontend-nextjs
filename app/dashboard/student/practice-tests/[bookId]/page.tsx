"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useBookTests } from "@/hooks/practice/useBookTests";
import { STUDENT_ROUTES } from "@/constants/routes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/dashboard/ErrorState";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { ArrowLeft, Clock, HelpCircle, Trophy } from "lucide-react";
import { TestModeModal } from "@/components/practice/TestModeModal";

export default function BookTestsPage() {
  const params = useParams();
  const bookId = params.bookId as string;
  const { tests, loading, error, refetch } = useBookTests(bookId);

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Danh sách bài test"
      subtitle="Chọn chế độ luyện tập hoặc thi thử."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <Link
        href={STUDENT_ROUTES.PRACTICE_HOME}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Tất cả bộ đề
      </Link>

      {loading ? (
        <div role="status" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <span className="sr-only">Đang tải bài test...</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-52 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : tests.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          Bộ đề này chưa có bài test nào.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {tests.map((test) => (
            <Card key={test.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Test {test.testNo}</CardTitle>
                  {(test.totalAttempts ?? 0) > 0 && (
                    <Badge variant="secondary">
                      Đã làm {test.totalAttempts} lần
                    </Badge>
                  )}
                </div>
                <CardDescription className="line-clamp-1">{test.title}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{test.durationMinutes} phút</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <HelpCircle className="h-4 w-4" />
                    <span>{test.totalQuestions} câu</span>
                  </div>
                </div>

                {(test.bestScore ?? 0) > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <Trophy className="h-4 w-4 text-amber-600" />
                    <span className="font-medium">Điểm cao nhất:</span>
                    <span className="text-primary font-semibold">{test.bestScore}</span>
                  </div>
                )}

                {test.bestTimeSeconds && (
                  <div className="text-xs text-muted-foreground">
                    Thời gian tốt nhất:{" "}
                    {Math.floor(test.bestTimeSeconds / 60)}m {test.bestTimeSeconds % 60}s
                  </div>
                )}

                {test.lastAttemptAt && (
                  <div className="text-xs text-muted-foreground">
                    Lần cuối: {new Date(test.lastAttemptAt).toLocaleDateString("vi-VN")}
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <TestModeModal 
                    bookId={bookId}
                    testId={test.id}
                    testTitle={`Test ${test.testNo} - ${test.title}`}
                    defaultTab="exam"
                    activeAttempts={test.activeAttempts}
                    trigger={<Button className="flex-1">Thi thử</Button>}
                  />
                  <TestModeModal 
                    bookId={bookId}
                    testId={test.id}
                    testTitle={`Test ${test.testNo} - ${test.title}`}
                    defaultTab="practice"
                    activeAttempts={test.activeAttempts}
                    trigger={<Button className="flex-1" variant="outline">Luyện tập</Button>}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
