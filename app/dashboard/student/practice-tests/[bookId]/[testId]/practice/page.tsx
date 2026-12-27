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
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-14">
      <Link
        href={STUDENT_ROUTES.PRACTICE_BOOK(params.bookId)}
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-700 hover:text-primary-hover"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Danh sách bài test
      </Link>
      <div className="soft-card space-y-6 p-6 sm:p-10">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{meta.title} - Luyện tập</h1>
        
        <p className="text-gray-600">
          Chế độ luyện tập cho phép bạn làm từng phần, không giới hạn thời gian.
        </p>

        <div className="pt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button 
            size="lg" 
            onClick={() => handleStart()} 
            disabled={starting}
            className="w-full text-lg h-16"
          >
            {starting ? "Đang chuẩn bị..." : "Bắt đầu từ Part 1"}
          </Button>
          
          <div className="grid grid-cols-3 gap-2">
            {meta.parts.map((p) => (
              <Button
                key={p.part_no}
                variant="outline"
                onClick={() => handleStart(p.part_no)}
                disabled={starting}
                className="h-16"
              >
                Part {p.part_no}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
