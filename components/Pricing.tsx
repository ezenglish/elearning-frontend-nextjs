type ToeicPlan = {
  name: string;
  audience: string;
  duration: string;
  oldPrice?: string;
  price: string;
  note?: string;
  badge?: string;
  cta: string;
  highlight?: boolean;
  features: string[];
};

const plans: ToeicPlan[] = [
  {
    name: "TOEIC Cơ Bản",
    audience: "Mất gốc / Người mới bắt đầu",
    duration: "42 buổi (14 + 4 + 24) + 5 buổi thi thử",
    oldPrice: "7.500.000đ",
    price: "7.500.000đ",
    note: "Lộ trình nền tảng giúp bạn xây gốc chắc và làm quen đề thi TOEIC.",
    cta: "Đăng ký ngay",
    features: [
      "Xây móng ngữ pháp và từ vựng từ đầu",
      "Làm quen format bài thi TOEIC Part 1-7",
      "Giải đề thực chiến theo từng giai đoạn",
      "Thi thử mô phỏng để đánh giá năng lực",
    ],
  },
  {
    name: "TOEIC 1 Kèm 1",
    audience: "Muốn tăng điểm nhanh / cá nhân hóa",
    duration: "42 buổi cá nhân hóa + 5 mock tests",
    oldPrice: "7.500.000đ",
    price: "4.500.000đ",
    note: "Giảng viên theo sát 1-1, tối ưu tốc độ tiến bộ theo điểm mục tiêu.",
    cta: "Tư vấn ngay",
    features: [
      "Phương pháp giải nhanh theo từng dạng bài",
      "Chữa đề chuyên sâu, tăng tốc độ làm bài",
      "Theo dõi tiến độ hằng tuần cùng giảng viên",
      "Định hướng chiến lược thi thật và tâm lý phòng thi",
    ],
  },
  {
    name: "TOEIC 1 Kèm 1 Ưu Đãi",
    audience: "Người đăng ký đầu tiên",
    duration: "42 buổi 1-1 + 5 mock tests ưu tiên lịch đẹp",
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
    <section id="pricing" className="section-spacing bg-white">
      <div className="section-container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#2B6BF3]">Học phí TOEIC</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1F2937] sm:text-4xl">
            Khóa học TOEIC & Học phí
          </h2>
          <p className="mt-4 text-[#6B7280]">
            Lựa chọn lộ trình phù hợp với mục tiêu điểm số và ngân sách của bạn.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`soft-card hover-lift relative flex h-full flex-col p-6 ${
                plan.highlight
                  ? "border-l-[5px] border-l-[#2B6BF3] ring-2 ring-[#2B6BF3]/25 md:scale-[1.03]"
                  : "border-l-[5px] border-l-[#2B6BF3]"
              }`}
            >
              {plan.highlight ? (
                <span className="badge-pulse absolute -top-3 right-5 rounded-full bg-[#2B6BF3] px-3 py-1 text-xs font-semibold text-white shadow-sm shadow-[#2B6BF3]/30">
                  {plan.badge}
                </span>
              ) : null}
              <p className="text-sm font-semibold text-[#2B6BF3]">{plan.audience}</p>
              <h3 className="mt-2 text-2xl font-bold text-[#1F2937]">{plan.name}</h3>
              <p className="mt-3 text-sm text-[#6B7280]">{plan.note}</p>
              <p className="mt-3 text-sm font-medium text-[#6B7280]">
                Thời lượng: {plan.duration}
              </p>

              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                {plan.oldPrice ? (
                  <p className="text-sm text-slate-500">
                    Giá gốc:{" "}
                    <span className="line-through decoration-2">{plan.oldPrice}</span>
                  </p>
                ) : null}
                <p className="mt-1 text-3xl font-bold text-slate-900">{plan.price}</p>
              </div>

              <ul className="mt-5 space-y-2 text-sm text-[#1F2937]">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <span className="text-[#2B6BF3]">✓</span> {feature}
                  </li>
                ))}
              </ul>
              <button
                className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  plan.highlight
                    ? "bg-[#2B6BF3] text-white shadow-sm shadow-[#2B6BF3]/25 hover:bg-[#1F5AE0]"
                    : "border border-[#E5E7EB] text-[#1F2937] hover:border-[#2B6BF3]/40 hover:text-[#2B6BF3]"
                }`}
              >
                {plan.cta}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
