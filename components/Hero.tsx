import Link from "next/link";
import StudyDay from "@/components/landing/StudyDay";
import { CONTACT_URL } from "@/constants/contact";

export default function Hero() {
  return (
    <section className="bg-blue-950 text-white">
      <div className="section-container grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-2 lg:gap-10 xl:grid-cols-[1fr_35rem] xl:gap-14 lg:py-16">
        <div>
          <h1 className="text-[1.75rem] font-bold leading-tight sm:text-4xl sm:leading-[1.2] lg:text-[2rem] xl:text-[2.375rem]">
            <span className="block text-balance">Học tiếng Anh nhanh hơn,</span>{" "}
            <span className="block text-balance">giao tiếp tự tin hơn</span>
          </h1>
          <p className="mt-4 max-w-md text-blue-100 sm:text-base">
            Học theo lớp với giảng viên, luyện đủ 7 Part TOEIC và ôn từ vựng mỗi ngày, tất cả trong một
            tài khoản.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-primary">
              Nhận tư vấn lộ trình
            </a>
            <Link href="/#khoa-hoc" className="ui-btn border-white/40 text-white hover:border-white hover:bg-white/10">
              Xem khóa học và học phí
            </Link>
          </div>
        </div>
        <StudyDay />
      </div>
    </section>
  );
}
