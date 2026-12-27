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
    icon: "bg-primary/10 text-primary",
    trend: "text-primary",
  },
  emerald: {
    icon: "bg-emerald-50 text-emerald-600",
    trend: "text-emerald-600",
  },
  violet: {
    icon: "bg-violet-50 text-violet-600",
    trend: "text-violet-600",
  },
  amber: {
    icon: "bg-amber-50 text-amber-600",
    trend: "text-amber-600",
  },
  rose: {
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
      className="soft-card p-4 sm:p-5"
    >
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-slate-600">
          {label}
        </p>
        {icon && (
          <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${colors.icon}`}>
            {icon}
          </div>
        )}
      </div>

      <p className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>

      <div className="mt-2 flex items-center gap-2">
        {hint && <p className="flex-1 text-sm text-slate-600">{hint}</p>}
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-bold ${
              isPositive
                ? "bg-emerald-50 text-emerald-600"
                : "bg-red-50 text-red-600"
            }`}
          >
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}
