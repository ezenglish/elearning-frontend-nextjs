"use client";

import type { ClassColor } from "@/src/mock/schedule";
import { CLASS_COLOR_STYLES } from "@/src/mock/schedule";

type CourseLegendItem = {
  course: string;
  color: ClassColor;
};

type CourseLegendProps = {
  items: CourseLegendItem[];
};

export default function CourseLegend({ items }: CourseLegendProps) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {items.map((item) => {
        const style = CLASS_COLOR_STYLES[item.color];
        return (
          <span
            key={item.course}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${style.bg} ${style.border} ${style.text}`}
          >
            <span className={`inline-block h-2 w-2 rounded-full ${style.dot}`} />
            {item.course}
          </span>
        );
      })}
    </div>
  );
}
