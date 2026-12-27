import Link from "next/link";
import SampleQuestion from "@/components/SampleQuestion";

export default function Hero() {
  return (
    <section className="border-b border-border bg-white">
      <div className="section-container grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-20">
        <div>
          <h1 className="text-[2rem] font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl">
            <span className="block">Học tiếng Anh nhanh hơn,</span>{" "}
            <span className="block">giao tiếp tự tin hơn</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Học theo lớp với giảng viên, luyện đủ 7 part TOEIC và ôn từ vựng mỗi
            ngày, tất cả trong một tài khoản.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/register" className="btn-primary h-12 px-6 text-base">
              Bắt đầu ngay hôm nay
            </Link>
            <Link href="/#khoa-hoc" className="btn-secondary h-12 px-6 text-base">
              Xem khóa học và học phí
            </Link>
          </div>
        </div>

        <SampleQuestion />
      </div>
    </section>
  );
}
