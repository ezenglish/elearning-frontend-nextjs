import Link from "next/link";
import { CONTACT_URL } from "@/constants/contact";

export default function CTA() {
  return (
    <section className="bg-primary-light py-10 sm:py-16">
      <div className="section-container">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Học thử miễn phí 7 ngày</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Trải nghiệm trước khi đăng ký, hoặc nhắn cho chúng tôi để được tư vấn lộ trình.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/register" className="ui-btn ui-btn-primary">
            Bắt đầu học thử
          </Link>
          <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-outline">
            Nhận tư vấn lộ trình
          </a>
        </div>
      </div>
    </section>
  );
}
