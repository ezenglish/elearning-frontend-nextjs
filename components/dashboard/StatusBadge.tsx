const STATUSES: Record<string, { label: string; className: string }> = {
  scheduled: { label: "Sắp diễn ra", className: "bg-primary-light text-primary-hover" },
  in_progress: { label: "Đang diễn ra", className: "bg-amber-100 text-amber-900" },
  completed: { label: "Đã hoàn thành", className: "bg-emerald-50 text-emerald-800" },
  cancelled: { label: "Đã hủy", className: "bg-red-50 text-red-700" },
  rescheduled: { label: "Đã đổi lịch", className: "bg-amber-100 text-amber-900" },
  active: { label: "Đang học", className: "bg-emerald-50 text-emerald-800" },
  open: { label: "Đang mở", className: "bg-emerald-50 text-emerald-800" },
  upcoming: { label: "Sắp mở", className: "bg-primary-light text-primary-hover" },
  closed: { label: "Đã đóng", className: "bg-slate-100 text-slate-700" },
  published: { label: "Đã xuất bản", className: "bg-emerald-50 text-emerald-800" },
  draft: { label: "Bản nháp", className: "bg-slate-100 text-slate-700" },
  archived: { label: "Đã lưu trữ", className: "bg-slate-100 text-slate-700" },
  inactive: { label: "Tạm dừng", className: "bg-slate-100 text-slate-700" },
};

/** Vietnamese label for a session, class or test status, whatever letter case the API sends. */
export function statusLabel(status: string | null | undefined): string {
  return STATUSES[status?.toLowerCase() ?? ""]?.label ?? status ?? "Chưa rõ";
}

export default function StatusBadge({ status }: { status: string | null | undefined }) {
  const style = STATUSES[status?.toLowerCase() ?? ""]?.className ?? "bg-slate-100 text-slate-700";
  return <span className={`ui-badge ${style}`}>{statusLabel(status)}</span>;
}
