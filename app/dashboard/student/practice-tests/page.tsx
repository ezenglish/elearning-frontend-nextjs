"use client";

import Link from "next/link";
import { useExamBooks } from "@/hooks/practice/useExamBooks";
import { STUDENT_ROUTES } from "@/constants/routes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Calendar, AlertCircle } from "lucide-react";

function BookCardSkeleton() {
  return (
    <Card className="flex flex-col overflow-hidden">
      <Skeleton className="aspect-[3/4] w-full" />
      <CardHeader className="flex-1">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full mt-2" />
        <Skeleton className="h-4 w-2/3 mt-1" />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-5 w-12" />
        </div>
        <Skeleton className="h-4 w-20" />
      </CardContent>
    </Card>
  );
}

export default function PracticeTestsPage() {
  const { books, loading, error, refetch } = useExamBooks();

  if (loading) {
    return (
      <div className="space-y-6 p-6">
        <div>
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-5 w-64 mt-2" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {books.map((book) => (
            <Link
              key={book.book_id}
              href={STUDENT_ROUTES.PRACTICE_BOOK(book.book_id)}
              className="group"
            >
              <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
                <div className="aspect-[3/4] w-full bg-muted">
                  {book.thumbnail_url ? (
                    <img
                      src={book.thumbnail_url}
                      alt={book.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary/10">
                      <BookOpen className="h-12 w-12 text-primary/40" />
                    </div>
                  )}
                </div>
                <CardHeader className="flex-1">
                  <CardTitle className="line-clamp-2 text-lg group-hover:text-primary">
                    {book.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {book.description || "Tài liệu luyện thi TOEIC chất lượng cao."}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {book.publisher && (
                      <Badge variant="outline" className="flex items-center gap-1">
                        {book.publisher}
                      </Badge>
                    )}
                    {book.year && (
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {book.year}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{book.total_tests} Tests</span>
                    {/* Placeholder for progress - will be populated when backend supports it */}
                    {/* <span>0 / {book.total_tests} completed</span> */}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}