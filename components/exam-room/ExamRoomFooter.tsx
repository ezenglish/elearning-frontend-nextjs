import { ChevronLeft, ChevronRight, Grid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShortcutsButton } from "./ShortcutsButton";

/** Moving between questions in the middle, the question list in the right corner. */
export function ExamRoomFooter({
  answered,
  total,
  exam,
  move,
}: {
  answered: number;
  total: number;
  /** A mock exam: its audio plays on its own. */
  exam: boolean;
  /** Left out while the recording decides when to move on. */
  move?: {
    onPrevious: () => void;
    onNext: () => void;
    hasPrevious: boolean;
    hasNext: boolean;
    onOpenList: () => void;
  };
}) {
  const count = (
    <>
      <Grid className="h-4 w-4" aria-hidden="true" />
      <span className="tabular-nums">
        {answered}/{total}
      </span>
    </>
  );
  return (
    <footer className="z-10 flex items-center gap-2 border-t border-border bg-surface px-3 py-2.5 sm:px-6">
      {/* Balances the right side; phones have no room for it. */}
      <div className="flex-1 max-md:hidden" />
      {move && (
        <div className="flex gap-2">
          <Button variant="outline" className="h-11 max-sm:px-3" onClick={move.onPrevious} disabled={!move.hasPrevious}>
            <ChevronLeft className="hidden h-5 w-5 sm:block" aria-hidden="true" />
            Trước
          </Button>
          <Button variant="outline" className="h-11 max-sm:px-3" onClick={move.onNext} disabled={!move.hasNext}>
            Sau
            <ChevronRight className="hidden h-5 w-5 sm:block" aria-hidden="true" />
          </Button>
        </div>
      )}
      <div className="flex flex-1 items-center justify-end gap-2">
        <ShortcutsButton exam={exam} />
        {move ? (
          <Button
            variant="secondary"
            className="h-11 px-4"
            aria-label={`Danh sách câu, đã làm ${answered}/${total}`}
            title="Danh sách câu"
            onClick={move.onOpenList}
          >
            {count}
          </Button>
        ) : (
          <p
            aria-label={`Đã làm ${answered}/${total} câu`}
            title="Số câu đã làm"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary-light px-4 font-semibold text-primary-hover"
          >
            {count}
          </p>
        )}
      </div>
    </footer>
  );
}
