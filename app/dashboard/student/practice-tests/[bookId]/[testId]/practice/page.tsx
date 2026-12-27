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

export default function PracticeIntroPage(props: {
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

  const handleStart = async (partNo?: number) => {
    try {
      // ponytail: practice mode is just mock mode but UI handles it differently (part by part)
      // the backend doesn't know about part-specific attempts yet, just creates a normal mock attempt
      const attempt = await start(params.bookId, params.testId, "practice");
      if (attempt && attempt.id) {
        // We push to a session with query param part if selected, else it starts at part 1
        const url = STUDENT_ROUTES.PRACTICE_SESSION(params.bookId, params.testId, attempt.id) + (partNo ? `?part=${partNo}` : "");
        router.push(url);
      }
    } catch (err) {
      console.error("Failed to start attempt:", err);
      notify.error(
        getApiErrorMessage(err, "Không thể bắt đầu bài luyện tập. Vui lòng thử lại.")
      );
    }
  };

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title={`${meta.title}, luyện tập`}
      subtitle="Làm từng phần, không giới hạn thời gian."
      back={{ label: "Danh sách bài test", href: STUDENT_ROUTES.PRACTICE_BOOK(params.bookId) }}
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      <div className="soft-card max-w-[720px] space-y-5 p-5 sm:p-6">
        <div>
          <h2 className="mb-3 text-lg font-bold text-slate-900">Bắt đầu từ Part</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {meta.parts.map((p) => (
              <button
                key={p.part_no}
                type="button"
                onClick={() => handleStart(p.part_no)}
                disabled={starting}
                className="focus-ring rounded-xl bg-slate-50 p-4 text-left font-semibold text-slate-900 hover:bg-primary-light disabled:opacity-60"
              >
                Part {p.part_no}
              </button>
            ))}
          </div>
        </div>
        <Button onClick={() => handleStart()} disabled={starting} className="w-full sm:w-auto">
          {starting ? "Đang chuẩn bị..." : "Bắt đầu từ Part 1"}
        </Button>
        <p className="text-sm text-slate-600">Đáp án và lời giải hiện ngay sau mỗi câu.</p>
      </div>
    </DashboardLayout>
  );
}
