import Link from "next/link";

export default function CTA() {
  return (
    <section className="section-spacing">
      <div className="section-container">
        <div className="rounded-3xl bg-gradient-to-r from-[#00A667] to-[#1F2937] px-6 py-12 text-center text-white shadow-xl shadow-[#00A667]/20 sm:px-10">
          <p className="text-sm font-semibold text-blue-100">
            Khởi động hành trình bứt phá ngay hôm nay
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Gia nhập EasyEnglish để giao tiếp tiếng Anh tự tin
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-blue-100 sm:text-base">
            Mở khóa toàn bộ bài học cao cấp, câu lạc bộ luyện nói trực tiếp và AI
            coach đồng hành. Trải nghiệm miễn phí 7 ngày.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/register"
              className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-blue-50"
            >
              Bắt đầu học thử
            </Link>
            <a
              href="https://www.facebook.com/profile.php?id=61580931628342"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-[#00A667]/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Nhận tư vấn lộ trình
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
