export const INPUT_CLASS =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export const SELECT_CLASS =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export const BTN_PRIMARY =
  "rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

export const BTN_SECONDARY =
  "rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

export const BTN_DANGER =
  "rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 transition hover:border-red-300 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50";

export const BTN_GHOST =
  "rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700 disabled:cursor-not-allowed disabled:opacity-50";

export const ASSIGNMENT_TYPE_LABELS: Record<string, string> = {
  toeic_listening: "TOEIC Listening",
  toeic_reading: "TOEIC Reading",
  toeic_full: "TOEIC Full Test",
  quiz: "Quiz tổng hợp",
};

export function getAssignmentTypeLabel(type?: string): string {
  if (!type) return "—";
  return ASSIGNMENT_TYPE_LABELS[type] ?? type;
}

export function nextOrderIndex<T extends { order_index: number }>(items: T[]): number {
  if (items.length === 0) return 0;
  return Math.max(...items.map((item) => item.order_index)) + 1;
}
