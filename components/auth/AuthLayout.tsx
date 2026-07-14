import type { ReactNode } from "react";

type AuthLayoutProps = {
  quote: string;
  title: string;
  subtitle: string;
  children: ReactNode;
};

export default function AuthLayout({
  quote,
  title,
  subtitle,
  children,
}: AuthLayoutProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-50">
      <div className="pointer-events-none absolute -left-20 top-10 h-56 w-56 rounded-full bg-blue-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-10 h-60 w-60 rounded-full bg-cyan-200/40 blur-3xl" />

      <section className="section-container flex min-h-screen items-center py-10">
        <div className="grid w-full items-stretch gap-6 lg:grid-cols-2">
          <aside className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-[#00A667] via-[#008A56] to-[#1F2937] p-8 text-white shadow-2xl shadow-[#00A667]/20 lg:flex lg:flex-col lg:justify-between">
            <div>
              <p className="inline-flex rounded-full border border-blue-200/40 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                EasyEnglish Premium
              </p>
              <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight">
                Học đúng lộ trình, tăng điểm đúng mục tiêu.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-blue-100">
                Nền tảng học tiếng Anh thực chiến với đội ngũ giảng viên đồng hành
                sát sao cho từng mục tiêu TOEIC và giao tiếp.
              </p>
            </div>

            <div className="soft-card bg-white/95 p-5 text-slate-900">
              <p className="text-sm font-semibold">50.000+ học viên tin tưởng</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                &ldquo;{quote}&rdquo;
              </p>
              <div className="mt-4 inline-flex rounded-full bg-[#00A667]/20 px-3 py-1 text-xs font-semibold text-white">
                Đánh giá trung bình 4.9/5
              </div>
            </div>
          </aside>

          <div className="flex items-center justify-center">
            <div className="w-full max-w-md">
              <div className="mb-6 text-center lg:text-left">
                <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {subtitle}
                </p>
              </div>
              {children}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
