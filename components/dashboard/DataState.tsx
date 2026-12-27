import Link from "next/link";
import { Inbox } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

/** Loading, error and empty states for a list. */
export default function DataState({
  loading,
  error,
  empty,
  hint,
  action,
}: {
  loading: boolean;
  error: string;
  empty: string;
  /** What to do so that the list fills up. */
  hint?: string;
  action?: { label: string; href: string };
}) {
  if (error) {
    return (
      <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {error}
      </p>
    );
  }
  if (loading) {
    return (
      <div role="status" className="mt-4 space-y-3">
        <span className="sr-only">Đang tải...</span>
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    );
  }
  return (
    <div className="mt-4 flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-slate-600">
      <Inbox className="h-7 w-7 text-slate-400" aria-hidden="true" />
      <p className={hint ? "text-base font-semibold text-slate-900" : ""}>{empty}</p>
      {hint && <p className="max-w-md">{hint}</p>}
      {action && (
        <Link href={action.href} className="ui-btn ui-btn-primary mt-2">
          {action.label}
        </Link>
      )}
    </div>
  );
}
