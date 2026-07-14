import type { ReactNode } from "react";

type AuthCenteredProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export default function AuthCentered({ title, subtitle, children }: AuthCenteredProps) {
  return (
    <div className="relative overflow-hidden bg-slate-50">
      <div className="pointer-events-none absolute -left-20 top-10 h-56 w-56 rounded-full bg-[#2B6BF3]/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-60 w-60 rounded-full bg-[#2B6BF3]/15 blur-3xl" />

      <section className="section-container flex min-h-[calc(100vh-5.5rem)] items-center justify-center py-10 pt-24">
        <div className="w-full max-w-[520px]">
          <div className="mb-6 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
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
