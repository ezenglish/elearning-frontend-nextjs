import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="section-spacing overflow-hidden bg-gradient-to-b from-blue-50 via-slate-50 to-slate-50">
      <div className="section-container grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="inline-flex rounded-full border border-blue-200 bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            Được tin tưởng bởi 50.000+ học viên toàn cầu
          </span>
          <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Học tiếng Anh nhanh hơn, giao tiếp tự tin hơn
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Chinh phục Ngữ pháp, IELTS, Business English và phản xạ giao tiếp
            thực tế với lộ trình bài bản, lớp luyện nói trực tiếp và AI phản hồi
            tức thì.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-blue-500/30 transition hover:bg-blue-700"
            >
              Bắt đầu ngay hôm nay
            </Link>
            <button className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700">
              Xem demo
            </button>
          </div>

          <div className="mt-7 flex flex-wrap gap-6 text-sm text-slate-600">
            <span>Đánh giá trung bình 4.9/5</span>
            <span>200+ bài học chuyên sâu</span>
            <span>Luyện nói mỗi ngày</span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="soft-card overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1200&auto=format&fit=crop"
              alt="Học viên học tiếng Anh trực tuyến"
              width={1200}
              height={800}
              className="h-[380px] w-full object-cover sm:h-[460px]"
              priority
            />
          </div>

          <div className="soft-card absolute -bottom-6 left-4 flex items-center gap-3 p-4 sm:left-8">
            <div className="h-10 w-10 rounded-xl bg-blue-100 text-center text-xl leading-10">
              🎯
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">Tiến độ tuần này</p>
              <p className="text-xs text-slate-500">+32% mức độ tự tin giao tiếp</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}