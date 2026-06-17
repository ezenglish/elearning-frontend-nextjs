import Link from "next/link";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type ScheduleBreadcrumbProps = {
  items: BreadcrumbItem[];
};

export default function ScheduleBreadcrumb({ items }: ScheduleBreadcrumbProps) {
  return (
    <nav className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={`${item.label}-${index}`} className="flex items-center gap-2">
            {index > 0 ? <span className="text-slate-300">›</span> : null}
            {item.href && !isLast ? (
              <Link
                href={item.href}
                className="font-medium transition-colors hover:text-blue-600"
              >
                {item.label}
              </Link>
            ) : (
              <span className={isLast ? "font-semibold text-slate-900" : "font-medium"}>
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
