"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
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
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-14">
      <Link
        href={STUDENT_ROUTES.PRACTICE_BOOK(params.bookId)}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Danh sách bài test
      </Link>
      <div className="soft-card space-y-6 p-6 sm:p-10">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{meta.title}</h1>
        
        <div className="flex gap-10 border-y border-border py-4 text-slate-600">
          <div>
            <p className="text-sm">Thời gian</p>
            <p className="text-xl font-bold text-slate-900">{meta.duration_minutes} phút</p>
          </div>
          <div>
            <p className="text-sm">Số câu hỏi</p>
            <p className="text-xl font-bold text-slate-900">{meta.total_questions} câu</p>
          </div>
        </div>

        <div className="pt-2">
          <Button 
            size="lg" 
            onClick={handleStart} 
            disabled={starting}
            className="w-full sm:w-auto"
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