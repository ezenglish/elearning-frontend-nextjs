"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useBookTests } from "@/hooks/practice/useBookTests";
import { STUDENT_ROUTES } from "@/constants/routes";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/dashboard/ErrorState";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { ArrowLeft } from "lucide-react";
import { TestItem } from "@/components/practice/TestItem";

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
        <div role="status" className="space-y-3">
          <span className="sr-only">Đang tải bài test...</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : tests.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center rounded-lg border border-dashed text-muted-foreground">
          Bộ đề này chưa có bài test nào.
        </div>
      ) : (
        <div className="space-y-3">
          {tests.map((test) => (
            <TestItem key={test.id} test={test} bookId={bookId} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
