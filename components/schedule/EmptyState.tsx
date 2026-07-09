type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: string;
};

export default function EmptyState({ title, description, icon = "📅" }: EmptyStateProps) {
  return (
    <div className="soft-card flex flex-col items-center justify-center rounded-2xl border border-slate-200 p-12 text-center">
      <span className="text-4xl" aria-hidden>
        {icon}
      </span>
      <p className="mt-4 text-base font-semibold text-slate-900">{title}</p>
      {description ? (
        <p className="mt-2 max-w-sm text-sm text-slate-500">{description}</p>
      ) : null}
    </div>
  );
}
