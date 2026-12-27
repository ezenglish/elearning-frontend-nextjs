"use client";

import { Check } from "lucide-react";
import Field from "@/components/ui/field";
import { TOEIC_PARTS } from "@/lib/homework";

export type PartChoice = { parts: number[]; other: boolean; otherName: string };
export const NO_PARTS: PartChoice = { parts: [], other: false, otherName: "" };

export function partChoiceError(choice: PartChoice): string {
  if (!choice.parts.length && !choice.other) return "Chọn ít nhất một Part.";
  if (choice.other && !choice.otherName.trim()) return "Nhập tên cho phần khác.";
  return "";
}

/** Payloads for the chosen parts. TOEIC parts keep their own number. */
export function toPartRequests(choice: PartChoice, usedNumbers: number[] = []) {
  const parts = [...choice.parts].sort((a, b) => a - b).map((no) => ({
    partNo: no,
    title: `Part ${no}: ${TOEIC_PARTS[no - 1].name}`,
    orderIndex: no - 1,
  }));
  if (choice.other) {
    // Numbers up to 7 belong to the TOEIC parts.
    const partNo = Math.max(7, ...usedNumbers) + 1;
    parts.push({ partNo, title: choice.otherName.trim(), orderIndex: partNo - 1 });
  }
  return parts;
}

export default function PartPicker({
  value,
  onChange,
  used = [],
}: {
  value: PartChoice;
  onChange: (value: PartChoice) => void;
  /** Part numbers the homework already has. */
  used?: number[];
}) {
  const card = (checked: boolean, title: string, note: string, onToggle: () => void, dashed = false) => (
    <label
      key={title}
      className={`relative flex cursor-pointer flex-col gap-1 rounded-2xl border px-4 py-3.5 focus-within:ring-2 focus-within:ring-primary/40 ${
        checked ? "border-primary bg-[#F5F8FF]" : "border-border hover:border-primary"
      } ${dashed ? "border-dashed" : ""}`}
    >
      <input type="checkbox" checked={checked} onChange={onToggle} className="sr-only" />
      <span className="flex items-center justify-between gap-2 font-semibold text-slate-900">
        {title}
        <span
          aria-hidden="true"
          className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${
            checked ? "border-primary bg-primary text-white" : "border-slate-300"
          }`}
        >
          {checked ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : null}
        </span>
      </span>
      <span className="text-sm text-slate-600">{note}</span>
    </label>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {TOEIC_PARTS.filter((part) => !used.includes(part.no)).map((part) =>
          card(value.parts.includes(part.no), `Part ${part.no}`, part.name, () =>
            onChange({
              ...value,
              parts: value.parts.includes(part.no)
                ? value.parts.filter((no) => no !== part.no)
                : [...value.parts, part.no],
            })
          )
        )}
        {card(value.other, "Phần khác", "Tự đặt tên", () => onChange({ ...value, other: !value.other }), true)}
      </div>
      {value.other ? (
        <Field label="Tên phần khác" required>
          <input
            className="ui-field h-12"
            maxLength={255}
            value={value.otherName}
            placeholder="Ví dụ: Từ vựng buổi 8"
            onChange={(event) => onChange({ ...value, otherName: event.target.value })}
          />
        </Field>
      ) : null}
    </div>
  );
}
