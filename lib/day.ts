/** Days travel as YYYY-MM-DD, so they are never shifted by a time zone. */
export const formatDay = (day: string) => day.slice(0, 10).split("-").reverse().join("/");

export const todayKey = () => new Date().toLocaleDateString("en-CA");

/** "Hạn 30/12/2026", "Hạn hôm nay", "Quá hạn từ 20/12/2026" */
export function dueLabel(dueDate: string, today = todayKey()): { text: string; overdue: boolean } {
  if (dueDate < today) return { text: `Quá hạn từ ${formatDay(dueDate)}`, overdue: true };
  if (dueDate === today) return { text: "Hạn hôm nay", overdue: false };
  return { text: `Hạn ${formatDay(dueDate)}`, overdue: false };
}
