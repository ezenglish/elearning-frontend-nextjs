import type { ReactNode } from "react";

/** Label, control and the hint or error below it. */
export default function Field({
  label,
  required,
  optional,
  hint,
  error,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold text-slate-900">
          {label}
          {required ? <span className="text-red-700"> *</span> : null}
          {optional ? <span className="font-normal text-slate-600"> (không bắt buộc)</span> : null}
        </span>
        {children}
      </label>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-red-700">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-sm text-slate-600">{hint}</p>
      ) : null}
    </div>
  );
}
