import type { ReactNode } from "react";

type AuthCenteredProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export default function AuthCentered({ title, subtitle, children }: AuthCenteredProps) {
  return (
    <div className="bg-slate-50">
      <section className="section-container flex min-h-[calc(100dvh-4.5rem)] items-start justify-center py-10 sm:items-center">
        <div className="w-full max-w-[440px]">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 ">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              {subtitle}
            </p>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
