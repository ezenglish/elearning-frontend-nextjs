import type { BugStatus } from "@/services/bug-report.service";

export const BUG_STATUS: Record<BugStatus, { label: string; className: string }> = {
  NEW: { label: "Mới", className: "bg-blue-50 text-primary-hover" },
  IN_PROGRESS: { label: "Đang xử lý", className: "bg-amber-50 text-amber-800" },
  RESOLVED: { label: "Đã xử lý", className: "bg-emerald-50 text-emerald-800" },
};

export default function StatusBadge({ status }: { status: BugStatus }) {
  return <span className={`ui-badge shrink-0 ${BUG_STATUS[status].className}`}>{BUG_STATUS[status].label}</span>;
}
