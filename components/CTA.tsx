import Link from "next/link";
import { CONTACT_URL } from "@/constants/contact";

export default function CTA() {
  return (
    <section className="bg-primary text-white">
      <div className="section-container flex flex-col items-start gap-8 py-14 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Gia nhập EasyEnglish để giao tiếp tiếng Anh tự tin
          </h2>
          <p className="mt-3 text-white">
            Trải nghiệm miễn phí 7 ngày, hoặc nhắn cho chúng tôi để được tư vấn lộ trình.
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/register"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-white px-6 font-semibold text-primary-hover hover:bg-primary-light focus-visible:outline-white"
          >
            Bắt đầu học thử
          </Link>
          <a
            href={CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center rounded-xl border border-white px-6 font-semibold text-white hover:bg-white/10 focus-visible:outline-white"
          >
            Nhận tư vấn lộ trình
          </a>
        </div>
      </div>
    </section>
  );
}
