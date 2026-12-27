/** Chips to keep the questions of one part. */
export function PartFilter({
  parts,
  value,
  onChange,
}: {
  parts: { part_no: number; count?: number }[];
  value?: number;
  onChange: (part?: number) => void;
}) {
  const chips = [{ part: undefined as number | undefined, label: "Tất cả" }].concat(
    parts.map(({ part_no, count }) => ({
      part: part_no,
      label: `Part ${part_no}${count === undefined ? "" : ` (${count})`}`,
    }))
  );
  return (
    <div role="group" aria-label="Lọc theo Part" className="flex gap-2 overflow-x-auto pb-1">
      {chips.map(({ part, label }) => (
        <button
          key={label}
          type="button"
          aria-pressed={value === part}
          onClick={() => onChange(part)}
          className={`h-10 shrink-0 rounded-lg border px-3.5 text-sm font-semibold tabular-nums ${
            value === part
              ? "border-primary bg-primary-light text-primary-hover"
              : "border-border bg-surface text-slate-700 hover:border-primary"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
