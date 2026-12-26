"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useResult } from "@/hooks/practice/useResult";
import { STUDENT_ROUTES } from "@/constants/routes";
import { AlertCircle, CheckCircle, XCircle, MinusCircle, BookOpen, Headphones } from "lucide-react";
import { useExamTest } from "@/hooks/practice/useExamTest";

export default function ResultPage(props: {
  params: Promise<{ bookId: string; testId: string; attemptId: string }>;
}) {
  const params = use(props.params);
  const router = useRouter();
  
  const { meta } = useExamTest(params.testId, undefined, undefined, true);
  const { data: result, loading, error } = useResult(params.attemptId);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-3xl space-y-4">
          <Skeleton className="h-10 w-1/3 mx-auto" />
          <div className="grid grid-cols-2 gap-4 mt-8">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
          <Skeleton className="h-64 w-full mt-4" />
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="flex h-screen items-center justify-center p-6 bg-gray-50">
        <div className="text-center text-red-500 bg-white p-8 rounded-xl shadow-sm border">
          <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
          <p className="text-lg font-medium">{error || "Không thể tải kết quả bài thi"}</p>
          <Button onClick={() => window.location.reload()} variant="outline" className="mt-4">
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Hoàn thành bài thi!</h1>
          <p className="text-gray-500 mb-6">{meta?.title || "Test Result"}</p>
          
          <div className="inline-flex border-[6px] border-[#3B82F6] rounded-full p-8 w-48 h-48 items-center justify-center flex-col">
            <span className="text-5xl font-black text-gray-900">{result.score !== null ? result.score : "—"}</span>
            <span className="text-gray-500 font-medium">{result.score !== null ? "/ 990" : "Chưa quy đổi"}</span>
          </div>
          
          <p className="mt-3 text-xs text-gray-500">
            {result.score !== null
              ? "Điểm ước tính theo bảng quy đổi tham khảo, có thể khác điểm thi TOEIC thật."
              : "Chỉ quy đổi điểm khi thi thử đủ cả hai phần, mỗi phần 100 câu."}
          </p>

          <div className="mt-6 flex items-center justify-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-green-500" /> Đúng: {result.total.correct}</div>
            <div className="flex items-center gap-1.5"><XCircle className="w-4 h-4 text-red-500" /> Sai: {result.total.wrong}</div>
            <div className="flex items-center gap-1.5"><MinusCircle className="w-4 h-4 text-gray-400" /> Bỏ qua: {result.total.skipped}</div>
          </div>
          
          <div className="mt-4 inline-block bg-blue-50 text-blue-700 px-4 py-1.5 rounded-full text-sm font-semibold">
            Độ chính xác: {result.total.accuracy}%
          </div>
        </div>

        {/* Score Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                <Headphones className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Listening</h3>
                <p className="text-sm text-gray-500">{result.listening.correct}/{result.listening.total} câu</p>
              </div>
            </div>
            <div className="text-3xl font-black text-[#3B82F6]">{result.listening.score !== null ? result.listening.score : "—"}</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border p-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Reading</h3>
                <p className="text-sm text-gray-500">{result.reading.correct}/{result.reading.total} câu</p>
              </div>
            </div>
            <div className="text-3xl font-black text-[#22C55E]">{result.reading.score !== null ? result.reading.score : "—"}</div>
          </div>
        </div>

        {/* Part Analysis */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Phân tích theo Part</h2>
          <div className="space-y-4">
            {result.parts.map((part) => (
              <div key={part.part} className="flex items-center justify-between p-4 rounded-lg bg-gray-50 border border-gray-100">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-10 rounded-full ${part.section === 'listening' ? 'bg-blue-400' : 'bg-green-400'}`} />
                  <div>
                    <h4 className="font-semibold text-gray-800">Part {part.part}</h4>
                    <p className="text-xs text-gray-500 uppercase">{part.section}</p>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <div className="font-medium text-gray-900">{part.correct}/{part.total}</div>
                    <div className="text-xs text-gray-500">Đúng</div>
                  </div>
                  <div className="text-right w-16">
                    <div className="font-bold text-gray-900">{part.accuracy}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          <Button 
            className="flex-1 py-6 text-base bg-blue-600 hover:bg-blue-700" 
            onClick={() => router.push(STUDENT_ROUTES.PRACTICE_REVIEW(params.bookId, params.testId, params.attemptId))}
          >
            Xem lại bài thi
          </Button>
          <Button 
            variant="outline"
            className="flex-1 py-6 text-base" 
            onClick={() => router.push(STUDENT_ROUTES.PRACTICE_BOOK(params.bookId))}
          >
            Quay lại danh sách
          </Button>
        </div>
      </div>
    </div>
  );
}