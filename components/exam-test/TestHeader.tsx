"use client";

import { Clock, Grid, ArrowLeft, CheckCircle, XCircle, MinusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { TestMetaResponse } from "@/types/exam-test";

interface TestHeaderProps {
  meta: TestMetaResponse;
  mode: "exam" | "review" | "practice";
  // For exam mode
  timeLeft?: number;
  answeredCount?: number;
  totalQuestions?: number;
  isMuted?: boolean;
  onToggleMute?: () => void;
  onSubmit?: () => void;
  submitting?: boolean;
  // For navigator
  onOpenNavigator: () => void;
  // For review mode stats
  correctCount?: number;
  wrongCount?: number;
  unansweredCount?: number;
  // Navigation
  backRoute?: string;
  // Current question (for review mode)
  currentQuestion?: number;
}

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function TestHeader({
  meta,
  mode,
  timeLeft = 0,
  answeredCount = 0,
  totalQuestions = 0,
  isMuted = false,
  onToggleMute,
  onSubmit,
  submitting = false,
  onOpenNavigator,
  correctCount = 0,
  wrongCount = 0,
  unansweredCount = 0,
  backRoute,
  currentQuestion,
}: TestHeaderProps) {
  const router = useRouter();

  const getModeLabel = () => {
    switch (mode) {
      case "exam":
        return "Thi thử";
      case "review":
        return "Xem lại bài làm";
      case "practice":
        return "Chế độ luyện tập";
      default:
        return "Bài thi";
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between bg-slate-900 px-4 text-white z-30 relative">
      {/* Left Section: Logo + Back + Title */}
      <div className="flex items-center gap-3">
        {backRoute && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Quay lại"
            className="text-white hover:bg-white/15 hover:text-white"
            onClick={() => router.push(backRoute)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <div className="hidden sm:block">
          <Image
            src="/1.jpg"
            alt="Easy English"
            width={734}
            height={298}
            className="h-9 w-auto rounded object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
        <div className="h-6 w-px bg-white/20 hidden sm:block"></div>
        <div className="flex flex-col">
          <h1 className="text-sm font-semibold sm:text-base truncate max-w-[150px] sm:max-w-xs">
            {meta.title}
          </h1>
          <span className="text-xs text-blue-200">{getModeLabel()}</span>
        </div>
      </div>

      {/* Center Section: Current Question (Review Mode) or Progress (Exam Mode) */}
      <div className="hidden md:flex items-center gap-4">
        {mode === "review" && currentQuestion !== undefined && (
          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-4 py-1.5">
            <span className="text-sm text-blue-100">Câu</span>
            <span className="text-lg font-bold">{currentQuestion}</span>
            <span className="text-sm text-blue-200">/ {meta.total_questions}</span>
          </div>
        )}
        {mode === "exam" && (
          <div className="flex items-center gap-2 bg-white/10 rounded-lg px-4 py-1.5">
            <span className="text-sm text-blue-100">Đã làm</span>
            <span className="text-lg font-bold">{answeredCount}</span>
            <span className="text-sm text-blue-200">/ {totalQuestions}</span>
          </div>
        )}
      </div>

      {/* Right Section: Timer + Stats + Navigator */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Timer - Only for exam mode */}
        {mode === "exam" && (
          <div className="flex items-center gap-1.5 bg-slate-950 rounded-lg px-3 py-1.5 text-sm font-semibold border border-white/10">
            <Clock className="h-4 w-4 text-amber-400" />
            <span className="tabular-nums">{formatTime(timeLeft)}</span>
          </div>
        )}

        {/* Review Mode Stats */}
        {mode === "review" && (
          <div className="hidden sm:flex items-center gap-3 mr-2">
            <div className="flex items-center gap-1 text-green-300 text-xs">
              <CheckCircle className="h-4 w-4" />
              <span className="font-medium">{correctCount}</span>
            </div>
            <div className="flex items-center gap-1 text-red-300 text-xs">
              <XCircle className="h-4 w-4" />
              <span className="font-medium">{wrongCount}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-300 text-xs">
              <MinusCircle className="h-4 w-4" />
              <span className="font-medium">{unansweredCount}</span>
            </div>
          </div>
        )}

        {/* Question Navigator Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onOpenNavigator}
          aria-label="Danh sách câu"
          className="h-10 border-white/30 bg-white/10 px-3 text-white hover:border-white hover:text-white"
        >
          <Grid className="h-4 w-4 " />
          <span className="hidden sm:inline text-sm">Danh sách câu</span>
        </Button>
      </div>
    </header>
  );
}
