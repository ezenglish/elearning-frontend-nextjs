import Link from "next/link";
import type { ReactNode } from "react";
import BrandLogo from "@/components/BrandLogo";

type AuthCenteredProps = {
  title: string;
  subtitle?: string;
  /** Line below the card, e.g. the link to the other form. */
  footer?: ReactNode;
  children: ReactNode;
};

export default function AuthCentered({ title, subtitle, footer, children }: AuthCenteredProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center gap-6 bg-slate-50 px-4 pb-12 pt-8 sm:pb-20 sm:pt-14">
      <Link href="/" aria-label="Về trang chủ" className="focus-ring rounded-lg">
        <BrandLogo className="h-16 mix-blend-multiply" />
      </Link>
      <div className="text-center">
        <h1 className="text-[1.75rem] font-bold leading-9 text-slate-900">{title}</h1>
        {subtitle ? <p className="mt-1 text-slate-600">{subtitle}</p> : null}
      </div>
      <section className="soft-card w-full max-w-[440px] p-6">{children}</section>
      {footer ? <p className="text-center text-slate-600">{footer}</p> : null}
    </main>
  );
}
