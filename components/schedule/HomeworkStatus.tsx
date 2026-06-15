import type { HomeworkSubmitStatus } from "@/constants/schedule";

const STATUS_CONFIG: Record<
  HomeworkSubmitStatus,
  { label: string; icon: string; className: string }
> = {
  submitted: {
    label: "Đã nộp",
    icon: "✅",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  pending: {
    label: "Chưa nộp",
    icon: "🟡",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  late: {
    label: "Nộp trễ",
    icon: "🔴",
    className: "bg-red-50 text-red-700 ring-red-200",
  },
  none: {
    label: "Không có",
    icon: "—",
    className: "bg-slate-50 text-slate-500 ring-slate-200",
  },
};

type HomeworkStatusProps = {
  status: HomeworkSubmitStatus;
};

export default function HomeworkStatus({ status }: HomeworkStatusProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${config.className}`}
    >
      <span aria-hidden>{config.icon}</span>
      {config.label}
    </span>
  );
}
