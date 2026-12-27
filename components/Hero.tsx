import Link from "next/link";

export default function Hero() {
  return (
    <section className="bg-blue-950 text-white">
      <div className="section-container py-12 text-center sm:py-20 lg:py-24">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold leading-tight sm:text-[3.25rem] sm:leading-[3.875rem]">
            Học tiếng Anh nhanh hơn, giao tiếp tự tin hơn
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-blue-100 sm:text-lg">
            Học theo lớp với giảng viên, luyện đủ 7 Part TOEIC và ôn từ vựng mỗi ngày, tất cả trong một
            tài khoản.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/register" className="ui-btn ui-btn-primary">
              Bắt đầu ngay hôm nay
            </Link>
            <Link href="/#khoa-hoc" className="ui-btn bg-white text-slate-900 hover:bg-primary-light">
              Xem khóa học và học phí
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
