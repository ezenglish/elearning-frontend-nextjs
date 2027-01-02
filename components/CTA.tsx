import { CONTACT_URL } from "@/constants/contact";

export default function CTA() {
  return (
    <section className="bg-primary py-10 text-white sm:py-16">
      <div className="section-container">
        <h2 className="landing-title !text-white">Học thử miễn phí 7 ngày</h2>
        <p className="mt-2 max-w-2xl">
          Nhắn cho chúng tôi để được cấp tài khoản học thử và tư vấn lộ trình.
        </p>
        <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="ui-btn mt-6 bg-white text-primary-hover hover:bg-blue-50 max-sm:w-full">
          Liên hệ học thử
        </a>
      </div>
    </section>
  );
}
