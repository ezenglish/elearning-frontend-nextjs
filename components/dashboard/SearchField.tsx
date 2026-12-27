import { Search } from "lucide-react";

export default function SearchField({
  label,
  value,
  onChange,
  className = "",
}: {
  /** Also the placeholder. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <Search
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500"
        aria-hidden="true"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="ui-field !pl-12"
      />
    </div>
  );
}
