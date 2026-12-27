import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Pager({
  page,
  totalPages,
  onChange,
  disabled,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  disabled?: boolean;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Phân trang" className="mt-4 flex items-center justify-between gap-3">
      <Button variant="outline" className="h-11" disabled={disabled || page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        Trước
      </Button>
      <span className="text-sm tabular-nums text-slate-600">
        Trang {page}/{totalPages}
      </span>
      <Button
        variant="outline"
        className="h-11"
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Sau
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Button>
    </nav>
  );
}
