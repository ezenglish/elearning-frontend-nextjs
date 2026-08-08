import { Clock, Send, Volume2, VolumeX, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTimer } from "@/hooks/practice/useTimer";

interface ExamTopBarProps {
  title?: string;
  totalQuestions: number;
  answeredCount: number;
  durationMinutes: number;
  submitting: boolean;
  onSubmit: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenMobileNav: () => void;
}

export function ExamTopBar({
  title = "Listening Test",
  totalQuestions,
  answeredCount,
  durationMinutes,
  submitting,
  onSubmit,
  isMuted,
  onToggleMute,
  onOpenMobileNav,
}: ExamTopBarProps) {
  const { formatted } = useTimer(durationMinutes, onSubmit);

  return (
    <header className="flex h-14 shrink-0 items-center justify-between bg-[#173B67] px-4 text-white shadow-md z-10 relative">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="lg:hidden text-white hover:bg-white/10"
          onClick={onOpenMobileNav}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="hidden sm:block font-bold text-xl tracking-tight">LOGO</div>
        <div className="h-6 w-px bg-white/20 hidden sm:block"></div>
        <h1 className="text-sm font-medium sm:text-base truncate max-w-[200px] sm:max-w-md">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleMute}
          className="text-white hover:bg-white/10 h-8 w-8"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>

        <div className="flex items-center gap-1 sm:gap-2 bg-white/10 rounded-full px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium">
          <span>{answeredCount}</span>
          <span className="text-white/60">/</span>
          <span className="text-white/60">{totalQuestions}</span>
        </div>

        <div className="flex items-center gap-1.5 bg-white/10 rounded-full px-2 sm:px-3 py-1 text-xs sm:text-sm font-medium">
          <Clock className="h-3.5 w-3.5 text-blue-200" />
          <span className="font-mono">{formatted}</span>
        </div>

        <Button
          onClick={onSubmit}
          disabled={submitting}
          className="bg-[#F59E0B] hover:bg-[#D97706] text-white font-semibold h-8 px-3 sm:px-4 text-xs sm:text-sm transition-colors border-none"
        >
          {submitting ? (
            "Submitting..."
          ) : (
            <>
              <Send className="w-3.5 h-3.5 sm:mr-2 hidden sm:block" />
              Submit
            </>
          )}
        </Button>
      </div>
    </header>
  );
}