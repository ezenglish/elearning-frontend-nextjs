import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatClock } from "@/lib/exam-room";

/** Leaving an exam: the clock keeps running, so say so before the student goes. */
export function LeaveExamDialog({
  open,
  onOpenChange,
  answered,
  total,
  timeLeft,
  deadline,
  saveFailed,
  leaving,
  onLeave,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  answered: number;
  total: number;
  timeLeft: number;
  deadline: number | null;
  saveFailed: boolean;
  leaving: boolean;
  onLeave: () => void;
  onSubmit: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !leaving && onOpenChange(next)}>
      <DialogContent className="max-w-md" aria-label="Thoát bài thi?">
        <DialogHeader>
          <DialogTitle>Thoát bài thi?</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 text-sm leading-6 text-slate-600">
          <p>
            Bạn đã làm {answered}/{total} câu, còn{" "}
            <strong className="tabular-nums text-slate-900">{formatClock(timeLeft)}</strong>.
          </p>
          <p>
            Đáp án đã chọn được lưu, nhưng{" "}
            <strong className="text-slate-900">đồng hồ vẫn chạy khi bạn thoát</strong>.
            {deadline !== null && (
              <>
                {" "}
                Để làm tiếp, hãy quay lại trước{" "}
                {new Date(deadline).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}.
              </>
            )}
          </p>
          {saveFailed && (
            <p role="alert" className="font-medium text-red-700">
              Câu trả lời gần nhất chưa lưu được. Nếu vẫn thoát, bạn có thể mất câu đó.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button className="h-11" onClick={() => onOpenChange(false)} disabled={leaving}>
            Ở lại làm tiếp
          </Button>
          <Button variant="outline" className="h-11" onClick={onLeave} disabled={leaving}>
            {leaving ? "Đang thoát..." : "Thoát, làm tiếp sau"}
          </Button>
          <Button variant="ghost" className="h-11" onClick={onSubmit} disabled={leaving}>
            Nộp bài và xem kết quả
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
