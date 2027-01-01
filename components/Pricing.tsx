import Link from "next/link";
import { Check } from "lucide-react";
import { CONTACT_URL } from "@/constants/contact";
import type { Tone } from "@/constants/tones";

type ToeicPlan = {
  name: string;
  tone: Tone;
  audience: string;
  duration: string;
  oldPrice?: string;
  price: string;
  note?: string;
  badge?: string;
  cta: string;
  /** Opens the advisor page instead of registration. */
  contact?: boolean;
  highlight?: boolean;
  /** Learning order, shown as numbered steps. */
  stages?: string[];
  features: string[];
};

const plans: ToeicPlan[] = [
  {
    name: "TOEIC Cơ Bản",
    tone: "cyan",
    audience: "Mất gốc, người mới bắt đầu",
    duration: "42 buổi (14 + 4 + 24) và 5 buổi thi thử",
    price: "7.500.000đ",
    note: "Lộ trình nền tảng giúp bạn xây gốc chắc và làm quen đề thi TOEIC.",
    cta: "Đăng ký ngay",
    stages: ["Lấy căn bản", "Làm quen dạng bài", "Giải đề thực chiến", "Thi thử"],
    features: [
      "Xây móng ngữ pháp và từ vựng từ đầu",
      "Làm quen format bài thi TOEIC Part 1-7",
      "Giải đề thực chiến theo từng giai đoạn",
      "Thi thử mô phỏng để đánh giá năng lực",
    ],
  },
  {
    name: "TOEIC 1 Kèm 1",
    tone: "violet",
    audience: "Muốn tăng điểm nhanh",
    duration: "42 buổi cá nhân hóa và 5 bài thi thử",
    oldPrice: "7.500.000đ",
    price: "4.500.000đ",
    note: "Giảng viên theo sát 1-1, tối ưu tốc độ tiến bộ theo điểm mục tiêu.",
    cta: "Tư vấn ngay",
    contact: true,
    features: [
      "Phương pháp giải nhanh theo từng dạng bài",
      "Chữa đề chuyên sâu, tăng tốc độ làm bài",
      "Theo dõi tiến độ hằng tuần cùng giảng viên",
      "Định hướng chiến lược thi thật và tâm lý phòng thi",
    ],
  },
  {
    name: "TOEIC 1 Kèm 1 Ưu Đãi",
    tone: "blue",
    audience: "Người đăng ký đầu tiên",
    duration: "42 buổi 1-1 và 5 bài thi thử, ưu tiên lịch đẹp",
    oldPrice: "7.500.000đ",
    price: "4.500.000đ",
    badge: "Ưu đãi giới hạn",
    note: "Gói nổi bật cho học viên chốt sớm, giữ mức học phí tốt nhất hiện tại.",
    cta: "Giữ suất ưu đãi",
    highlight: true,
    features: [
      "Trọn quyền lợi của khóa TOEIC 1 kèm 1",
      "Ưu tiên xếp lịch học theo khung giờ mong muốn",
      "Ưu tiên xếp lớp và hỗ trợ tài liệu ôn thi",
      "Tặng buổi định hướng chiến lược tăng điểm đầu khóa",
    ],
  },
];

export default function Pricing() {
  return (
    <section id="khoa-hoc" className="section-spacing scroll-mt-20 bg-white">
      <div className="section-container">
        <h2 className="landing-title">
          Khóa học TOEIC và học phí
        </h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Chọn lộ trình phù hợp với mục tiêu điểm số và ngân sách của bạn.
        </p>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const ctaClass = `ui-btn mt-6 w-full ${plan.highlight ? "ui-btn-primary" : "ui-btn-outline"}`;
            return (
              <article
                key={plan.name}
                data-tone={plan.tone}
                className={`flex flex-col overflow-hidden rounded-2xl bg-white p-6 ${
                  plan.highlight ? "border border-primary ring-1 ring-primary" : "border border-border"
                }`}
              >
                <div className="-mx-6 -mt-6 bg-tone-soft px-6 py-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                    {plan.badge ? (
                      <span className="ui-badge bg-amber-100 text-amber-900">{plan.badge}</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm font-medium text-tone">{plan.audience}</p>
                </div>

                <p className="mt-5 flex flex-wrap items-baseline gap-x-3">
                  <span className="text-2xl font-bold text-slate-900">{plan.price}</span>
                  {plan.oldPrice ? (
                    <s className="text-slate-500">
                      <span className="sr-only">Giá gốc </span>
                      {plan.oldPrice}
                    </s>
                  ) : null}
                </p>
                <p className="mt-2 text-sm text-slate-600">{plan.duration}</p>
                <p className="mt-4 text-sm leading-relaxed text-slate-700">{plan.note}</p>

                {plan.stages ? (
                  <ol className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-800">
                    {plan.stages.map((stage, index) => (
                      <li key={stage} className="rounded-lg bg-tone-soft px-3 py-2">
                        <span className="font-semibold text-tone">{index + 1}.</span> {stage}
                      </li>
                    ))}
                  </ol>
                ) : null}

                <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-800">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-tone" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>

                {plan.contact ? (
                  <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className={ctaClass}>
                    {plan.cta}
                  </a>
                ) : (
                  <Link href="/register" className={ctaClass}>
                    {plan.cta}
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
