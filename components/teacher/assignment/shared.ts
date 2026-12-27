export const INPUT_CLASS = "ui-field mt-1";

export const SELECT_CLASS =
  "mt-1 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

export const BTN_PRIMARY = "ui-btn ui-btn-primary";

export const BTN_SECONDARY = "ui-btn ui-btn-outline";

export const BTN_DANGER = "ui-btn ui-btn-outline ui-btn-sm text-red-700";

export const BTN_GHOST = "ui-btn ui-btn-outline ui-btn-sm";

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
