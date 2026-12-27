"use client";

import { BookOpen } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import DashboardLayout from "@/components/dashboard/Layout";
import { CollapsibleBookCard } from "@/components/practice/CollapsibleBookCard";
import { Skeleton } from "@/components/ui/skeleton";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { useExamBooksWithTests } from "@/hooks/practice/useExamBooksWithTests";

export default function PracticeTestsPage() {
  const { books, loading, error, refetch } = useExamBooksWithTests();

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Luyện đề TOEIC"
      subtitle="Chọn một bộ đề để thi thử hoặc luyện theo part."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      {loading ? (
        <div role="status" className="space-y-4">
          <span className="sr-only">Đang tải bộ đề...</span>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : books.length === 0 ? (
        <div className="soft-card flex flex-col items-center px-6 py-14 text-center">
          <BookOpen className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-slate-600">Chưa có bộ đề nào được phát hành.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {books.map((book, index) => (
            <CollapsibleBookCard key={book.id} book={book} defaultExpanded={index === 0} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
