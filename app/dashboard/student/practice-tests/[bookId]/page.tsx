"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useBookTests } from "@/hooks/practice/useBookTests";
import { STUDENT_ROUTES } from "@/constants/routes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, HelpCircle, Trophy, AlertCircle, ArrowLeft, RotateCcw, Loader2 } from "lucide-react";
import { TestModeModal } from "@/components/practice/TestModeModal";

function TestCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-5 w-16" />
        </div>
        <Skeleton className="h-4 w-3/4 mt-2" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-4">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      </CardContent>
    </Card>
  );
}

interface StartButtonProps {
  href: string;
  label: string;
  variant?: "default" | "outline";
}

function StartButton({ href, label, variant = "default" }: StartButtonProps) {
  return (
    <Button
      className="flex-1"
      variant={variant}
      asChild
    >
      <Link href={href}>{label}</Link>
    </Button>
  );
}

export default function BookTestsPage() {
  const params = useParams();
  const bookId = params.bookId as string;
  const { tests, loading, error, refetch } = useBookTests(bookId);

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-9 w-9 rounded-full" />
          <div>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-64 mt-2" />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <TestCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
        <p className="text-destructive">{error}</p>
        <Button onClick={refetch}>Thử lại</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={STUDENT_ROUTES.PRACTICE_HOME}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Danh sách bài test</h1>
          <p className="text-muted-foreground">Chọn chế độ luyện tập hoặc thi thử</p>
        </div>
      </div>

      {tests.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          Bộ đề này chưa có bài test nào.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {tests.map((test) => (
            <Card key={test.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Test {test.testNo}</CardTitle>
                  {(test.totalAttempts ?? 0) > 0 && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <RotateCcw className="h-3 w-3" />
                      {test.totalAttempts}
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
                    <Trophy className="h-4 w-4 text-yellow-500" />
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
                    defaultTab="mock"
                    trigger={<Button className="flex-1">Thi thử</Button>}
                  />
                  <TestModeModal 
                    bookId={bookId}
                    testId={test.id}
                    testTitle={`Test ${test.testNo} - ${test.title}`}
                    defaultTab="practice"
                    trigger={<Button className="flex-1" variant="outline">Luyện tập</Button>}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}