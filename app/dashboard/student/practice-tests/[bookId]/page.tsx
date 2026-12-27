"use client";

import { useParams } from "next/navigation";
import { useBookTests } from "@/hooks/practice/useBookTests";
import { STUDENT_ROUTES } from "@/constants/routes";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/dashboard/ErrorState";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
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
      back={{ label: "Tất cả bộ đề", href: STUDENT_ROUTES.PRACTICE_HOME }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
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
        <div className="soft-card p-8 text-center text-slate-600">
          Bộ đề này chưa có bài test nào.
        </div>
      ) : (
        <div className="soft-card divide-y divide-border px-5 py-1 sm:px-6">
          {tests.map((test) => (
            <TestItem key={test.id} test={test} bookId={bookId} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
