import Link from "next/link";
import StatusBadge from "@/components/bug-reports/StatusBadge";
import { formatDateTime } from "@/lib/attempt-label";
import type { BugReportItem } from "@/services/bug-report.service";

export default function BugReportList({
  items,
  baseHref,
  forStaff = false,
}: {
  items: BugReportItem[];
  baseHref: string;
  /** Names the reporter and points out reports that wait for an answer. */
  forStaff?: boolean;
}) {
  return (
    <ul className="divide-y divide-border">
      {items.map((item) => {
        const waiting = item.status !== "RESOLVED" && !item.answered;
        const note = forStaff ? (waiting ? "Chờ trả lời" : "") : item.answered ? "Đã có trả lời" : "";
        return (
          <li key={item.id}>
            <Link
              href={`${baseHref}/${item.id}`}
              className="flex items-start justify-between gap-4 px-5 py-4 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 sm:px-6"
            >
              <span className="min-w-0">
                <span className="block break-words font-semibold text-slate-900">{item.title}</span>
                <span className="block break-words text-sm text-slate-600">
                  {[forStaff && (item.reporter.name || item.reporter.email), formatDateTime(item.updatedAt), note]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
              <StatusBadge status={item.status} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
