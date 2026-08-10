"use client";

import { useExamBooksWithTests } from "@/hooks/practice/useExamBooksWithTests";
import { CollapsibleBookCard } from "@/components/practice/CollapsibleBookCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { AlertCircle, ChevronDown, ChevronRight } from "lucide-react";

function BookCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-5 w-5" />
          <div>
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-24 mt-1" />
          </div>
        </div>
        <Skeleton className="h-6 w-16" />
      </div>
    </Card>
  );
}

export default function PracticeTestsPage() {
  const { books, loading, error, refetch } = useExamBooksWithTests();

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-64 mt-2" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <BookCardSkeleton key={i} />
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
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Luyện đề TOEIC</h1>
        <p className="text-muted-foreground">Chọn một bộ đề để bắt đầu luyện tập</p>
      </div>

      {books.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          Chưa có bộ đề nào được phát hành.
        </div>
      ) : (
        <div className="space-y-3">
          {books.map((book) => (
            <CollapsibleBookCard 
              key={book.id} 
              book={book} 
            />
          ))}
        </div>
      )}
    </div>
  );
}