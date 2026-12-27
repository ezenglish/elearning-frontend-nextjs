"use client";

import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useStartAttempt } from "@/hooks/practice/useStartAttempt";
import { STUDENT_ROUTES } from "@/constants/routes";
import { useExamTest } from "@/hooks/practice/useExamTest";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";

export default function MockIntroPage(props: {
  params: Promise<{ bookId: string; testId: string }>;
}) {
  const params = use(props.params);
  const router = useRouter();
  const { meta, loading, error } = useExamTest(params.testId, undefined, undefined, true);
  const { start, loading: starting } = useStartAttempt();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center p-6">
        <div className="w-full max-w-2xl space-y-4">
          <Skeleton className="h-10 w-3/4 mx-auto" />
          <Skeleton className="h-6 w-1/2 mx-auto" />
          <Skeleton className="h-32 w-full mt-8" />
        </div>
      </div>
    );
  }

  if (error || !meta) {
    return (
      <div className="flex h-screen items-center justify-center p-6">
        <div className="text-center text-red-700">
          <p>{error || "Không thể tải thông tin bài kiểm tra."}</p>
          <Button onClick={() => window.location.reload()} variant="outline" className="mt-4">
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  const handleStart = async () => {
    try {
      const attempt = await start(params.bookId, params.testId, "exam");
      if (attempt && attempt.id) {
        router.push(STUDENT_ROUTES.PRACTICE_MOCK_SESSION(params.bookId, params.testId, attempt.id));
      }
    } catch (err) {
      console.error("Failed to start attempt:", err);
      notify.error(
        getApiErrorMessage(err, "Không thể bắt đầu bài thi. Vui lòng thử lại.")
      );
    }
  };

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={meta.title}
      subtitle="Thi thử như bài thi thật."
      back={{ label: "Danh sách bài test", href: STUDENT_ROUTES.PRACTICE_BOOK(params.bookId) }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <div className="soft-card max-w-[720px] space-y-5 p-5 sm:p-6">
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {[
            ["Thời gian", `${meta.duration_minutes} phút`],
            ["Số câu hỏi", `${meta.total_questions} câu`],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-slate-600">{label}</dt>
              <dd className="text-[1.375rem] font-bold leading-8 text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>
        <Button onClick={handleStart} disabled={starting} className="w-full sm:w-auto">
          {starting ? "Đang chuẩn bị..." : "Bắt đầu làm bài thi"}
        </Button>
        <p className="text-sm text-slate-600">Đồng hồ bắt đầu chạy ngay khi bạn bấm Bắt đầu.</p>
      </div>
    </DashboardLayout>
  );
}