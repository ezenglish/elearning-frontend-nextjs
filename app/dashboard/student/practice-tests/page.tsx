"use client";

import { useExamBooksWithTests } from "@/hooks/practice/useExamBooksWithTests";
import { CollapsibleBookCard } from "@/components/practice/CollapsibleBookCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, BookOpen } from "lucide-react";

function BookCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center">
            <Skeleton className="h-6 w-6 rounded-lg" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-8 w-20 rounded-full" />
      </div>
    </div>
  );
}

export default function PracticeTestsPage() {
  const { books, loading, error, refetch } = useExamBooksWithTests();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 p-8">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="space-y-3">
            <Skeleton className="h-10 w-56 rounded-lg" />
            <Skeleton className="h-5 w-80 rounded-lg" />
          </div>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <BookCardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30 flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl shadow-lg shadow-red-100/50 p-10 text-center max-w-md">
          <div className="h-16 w-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="h-8 w-8 text-red-500" />
          </div>
          <p className="text-red-600 font-medium mb-6">{error}</p>
          <Button onClick={refetch} className="rounded-full px-8">Thử lại</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <div className="max-w-5xl mx-auto p-8">
        {/* Header Section */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#2B59FF] to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200/50">
              <BookOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Luyện đề TOEIC</h1>
              <p className="text-gray-500 mt-1">Chọn một bộ đề để bắt đầu luyện tập</p>
            </div>
          </div>
        </div>

        {/* Books List */}
        {books.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-sm border border-gray-100/50 p-16 text-center">
            <div className="h-16 w-16 rounded-2xl bg-gray-50 flex items-center justify-center mx-auto mb-4">
              <BookOpen className="h-8 w-8 text-gray-300" />
            </div>
            <p className="text-gray-400">Chưa có bộ đề nào được phát hành.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {books.map((book) => (
              <CollapsibleBookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}