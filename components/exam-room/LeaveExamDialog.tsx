import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import Modal from "@/components/ui/modal";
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
  if (!open) return null;
  return (
    <Modal
      title="Thoát bài thi?"
      icon={LogOut}
      tone="amber"
      onClose={() => !leaving && onOpenChange(false)}
    >
        <div className="space-y-2 text-slate-600">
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
        <div className="mt-5 flex flex-col gap-3">
          <Button onClick={() => onOpenChange(false)} disabled={leaving}>
            Ở lại làm tiếp
          </Button>
          <Button variant="outline" onClick={onLeave} disabled={leaving}>
            {leaving ? "Đang thoát..." : "Thoát, làm tiếp sau"}
          </Button>
          <Button variant="success" onClick={onSubmit} disabled={leaving}>
            Nộp bài và xem kết quả
          </Button>
        </div>
    </Modal>
  );
}
