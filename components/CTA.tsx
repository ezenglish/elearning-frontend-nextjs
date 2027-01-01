import Link from "next/link";
import { CONTACT_URL } from "@/constants/contact";

export default function CTA() {
  return (
    <section className="bg-primary py-10 text-white sm:py-16">
      <div className="section-container">
        <h2 className="landing-title !text-white">Học thử miễn phí 7 ngày</h2>
        <p className="mt-2 max-w-2xl">
          Trải nghiệm trước khi đăng ký, hoặc nhắn cho chúng tôi để được tư vấn lộ trình.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/register" className="ui-btn bg-white text-primary-hover hover:bg-blue-50">
            Bắt đầu học thử
          </Link>
          <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="ui-btn border-white/60 text-white hover:border-white hover:bg-white/10">
            Nhận tư vấn lộ trình
          </a>
        </div>
      </div>
    </section>
  );
}
