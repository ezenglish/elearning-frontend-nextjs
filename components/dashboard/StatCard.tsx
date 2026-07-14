type StatCardProps = {
  label: string;
  value: string;
  hint?: string;
  icon?: React.ReactNode;
  /** Accent color: 'blue' | 'emerald' | 'violet' | 'amber' | 'rose' */
  accent?: "blue" | "emerald" | "violet" | "amber" | "rose";
  /** Trend string e.g. '+12%' or '-3%' */
  trend?: string;
};

const accentMap = {
  blue: {
    border: "border-t-[#00A667]",
    icon: "bg-[#00A667]/10 text-[#00A667]",
    trend: "text-[#00A667]",
  },
  emerald: {
    border: "border-t-emerald-500",
    icon: "bg-emerald-50 text-emerald-600",
    trend: "text-emerald-600",
  },
  violet: {
    border: "border-t-violet-500",
    icon: "bg-violet-50 text-violet-600",
    trend: "text-violet-600",
  },
  amber: {
    border: "border-t-amber-400",
    icon: "bg-amber-50 text-amber-600",
    trend: "text-amber-600",
  },
  rose: {
    border: "border-t-rose-500",
    icon: "bg-rose-50 text-rose-600",
    trend: "text-rose-600",
  },
};

export default function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "blue",
  trend,
}: StatCardProps) {
  const colors = accentMap[accent];
  const isPositive = trend?.startsWith("+");

  return (
    <div
      className={`soft-card border-t-4 ${colors.border} p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-18px_rgba(15,23,42,0.2)]`}
    >
      <div className="flex items-start justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </p>
        {icon && (
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${colors.icon}`}>
            {icon}
          </div>
        )}
      </div>

      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      <div className="mt-2 flex items-center gap-2">
        {hint && <p className="text-xs text-slate-500 flex-1">{hint}</p>}
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${
              isPositive
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {isPositive ? "↑" : "↓"} {trend}
          </span>
        )}
      </div>
    </div>
  );
}
