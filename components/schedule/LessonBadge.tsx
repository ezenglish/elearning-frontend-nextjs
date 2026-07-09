import type { LessonStatus } from "@/constants/schedule";

const STATUS_CONFIG: Record<
  LessonStatus,
  { label: string; className: string }
> = {
  completed: {
    label: "Đã học",
    className: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  pending: {
    label: "Chưa học",
    className: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  late: {
    label: "Trễ hạn",
    className: "bg-red-50 text-red-700 ring-red-200",
  },
};

type LessonBadgeProps = {
  status: LessonStatus;
};

export default function LessonBadge({ status }: LessonBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${config.className}`}
    >
      {config.label}
    </span>
  );
}
