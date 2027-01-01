import { ChevronLeft, ChevronRight, Grid } from "lucide-react";
import { Button } from "@/components/ui/button";

const key = "rounded border border-border bg-slate-50 px-1.5 py-0.5 font-sans text-xs font-semibold text-slate-700";

export function ExamRoomFooter({
  onPrevious,
  onNext,
  hasPrevious,
  hasNext,
  onOpenList,
  position,
  optionKeys,
}: {
  onPrevious: () => void;
  onNext: () => void;
  hasPrevious: boolean;
  hasNext: boolean;
  onOpenList: () => void;
  position?: string;
  /** The letters that pick an answer on this screen: only three in Part 2. */
  optionKeys: string[];
}) {
  return (
    <footer className="z-10 border-t border-border bg-surface px-3 py-2.5 sm:px-6">
      {/* Phones have no room for the arrows next to the three labels. */}
      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" className="h-11 max-sm:px-3" onClick={onPrevious} disabled={!hasPrevious}>
          <ChevronLeft className="hidden h-5 w-5 sm:block" aria-hidden="true" />
          Trước
        </Button>
        <div className="flex items-center gap-4">
          <Button variant="ghost" className="h-11 max-sm:px-2" onClick={onOpenList}>
            <Grid className="h-4 w-4" aria-hidden="true" />
            Danh sách câu{position ? `, ${position}` : ""}
          </Button>
          <p className="hidden items-center gap-1.5 text-sm text-slate-600 lg:flex">
            {optionKeys.length > 0 && (
              <>
                {optionKeys.map((letter) => (
                  <kbd key={letter} className={key}>
                    {letter}
                  </kbd>
                ))}
                chọn đáp án,
              </>
            )}
            phím mũi tên để chuyển câu
          </p>
        </div>
        <Button variant="outline" className="h-11 max-sm:px-3" onClick={onNext} disabled={!hasNext}>
          Sau
          <ChevronRight className="hidden h-5 w-5 sm:block" aria-hidden="true" />
        </Button>
      </div>
    </footer>
  );
}
