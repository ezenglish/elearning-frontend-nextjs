"use client";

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
        <div className="text-center text-red-500">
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
    <div className="container mx-auto p-6 max-w-4xl py-12">
      <div className="bg-white rounded-xl shadow-sm border p-8 text-center space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">{meta.title}</h1>
        
        <div className="flex justify-center gap-8 text-gray-600">
          <div>
            <p className="text-sm uppercase tracking-wide font-semibold">Thời gian</p>
            <p className="text-xl">{meta.duration_minutes} phút</p>
          </div>
          <div>
            <p className="text-sm uppercase tracking-wide font-semibold">Số câu hỏi</p>
            <p className="text-xl">{meta.total_questions} câu</p>
          </div>
        </div>

        <div className="pt-8">
          <Button 
            size="lg" 
            onClick={handleStart} 
            disabled={starting}
            className="w-full sm:w-auto px-12 py-6 text-lg"
          >
            {starting ? "Đang chuẩn bị..." : "Bắt đầu làm bài thi"}
          </Button>
          <p className="text-sm text-gray-500 mt-4">
            Lưu ý: Thời gian sẽ bắt đầu đếm ngược ngay khi bạn nhấn Bắt đầu.
          </p>
        </div>
      </div>
    </div>
  );
}