import { dueLabel } from "@/lib/day";

export function DueDate({ date }: { date: string }) {
  const { text, overdue } = dueLabel(date);
  return <p className={`text-sm ${overdue ? "font-semibold text-red-700" : "text-slate-600"}`}>{text}</p>;
}
