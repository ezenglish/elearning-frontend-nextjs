type ToeicCard = {
  title: string;
  audience: string;
  cta: string;
  badge?: string;
  highlight?: boolean;
  stages: string[];
  features: string[];
};

const toeicCards: ToeicCard[] = [
  {
    title: "Khóa TOEIC Cơ Bản",
    audience: "Người mới bắt đầu / mất gốc",
    cta: "Xem chi tiết",
    stages: [
      "Giai đoạn 1: Lấy căn bản",
      "Giai đoạn 2: Làm quen dạng bài",
      "Giai đoạn 3: Giải đề thực chiến",
      "Giai đoạn 4: Thi thử",
    ],
    features: [
      "Nền tảng từ vựng + ngữ pháp",
      "Làm quen format đề TOEIC",
      "Lộ trình dễ theo",
      "Học từng bước",
    ],
  },
  {
    title: "Khóa TOEIC 1 Kèm 1",
    audience: "Người cần tăng điểm nhanh",
    cta: "Đăng ký ngay",
    stages: [
      "Lộ trình 42 buổi cá nhân hóa",
      "Thực hành theo mục tiêu điểm",
      "Bám sát tiến độ mỗi tuần",
      "Tăng tốc trước kỳ thi",
    ],
    features: [
      "Giáo viên theo sát riêng",
      "Lộ trình cá nhân hóa",
      "Chữa bài trực tiếp",
      "Cam kết tiến bộ rõ rệt",
    ],
  },
  {
    title: "TOEIC 1 Kèm 1 Ưu Đãi Sớm",
    audience: "Dành cho người đăng ký đầu tiên",
    cta: "Giữ suất ưu đãi",
    badge: "ƯU ĐÃI GIỚI HẠN",
    highlight: true,
    stages: [
      "Ưu tiên xếp lịch học đẹp",
      "Giữ chỗ trước mùa cao điểm",
      "Theo dõi kết quả sát sao",
      "Đồng hành 1-1 toàn khóa",
    ],
    features: [
      "Full quyền lợi khóa 1 kèm 1",
      "Ưu đãi học phí đặc biệt",
      "Số lượng giới hạn",
      "Ưu tiên xếp lịch",
    ],
  },
];

export default function ToeicCourses() {
  return (
    <section id="khoa-hoc" className="section-spacing scroll-mt-24 bg-white">
      <div className="section-container">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-[#00A667]">Chương trình TOEIC</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1F2937] sm:text-4xl">
            Khóa học TOEIC nổi bật
          </h2>
          <p className="mt-4 text-[#6B7280]">
            Lộ trình học tinh gọn, thực chiến, giúp bạn nâng band điểm nhanh
            chóng.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {toeicCards.map((card) => (
            <article
              key={card.title}
              className={`soft-card hover-lift flex h-full flex-col p-6 ${
                card.highlight
                  ? "relative border-l-[5px] border-l-[#00A667] ring-2 ring-[#00A667]/30 md:scale-[1.02]"
                  : "border-l-[5px] border-l-[#2B6BF3]"
              }`}
            >
              {card.badge ? (
                <span className="badge-pulse absolute -top-3 right-5 rounded-full bg-[#00A667] px-3 py-1 text-xs font-semibold text-white shadow-sm shadow-[#00A667]/30">
                  {card.badge}
                </span>
              ) : null}

              <p className="text-sm font-semibold text-[#00A667]">TOEIC 0 - 550+</p>
              <h3 className="mt-2 text-xl font-bold text-[#1F2937]">{card.title}</h3>
              <p className="mt-2 text-sm text-[#6B7280]">{card.audience}</p>

              <div className="mt-4 rounded-xl border border-[#00A667]/20 bg-[#00A667]/5 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#00A667]">
                  Lộ trình nổi bật
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-[#1F2937]">
                  {card.stages.map((stage) => (
                    <li key={stage}>• {stage}</li>
                  ))}
                </ul>
              </div>

              <ul className="mt-5 space-y-2 text-sm text-[#1F2937]">
                {card.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2">
                    <span className="text-[#00A667]">✓</span> {feature}
                  </li>
                ))}
              </ul>

              <button
                className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  card.highlight
                    ? "bg-[#00A667] text-white shadow-sm shadow-[#00A667]/25 hover:bg-[#008A56]"
                    : "border border-[#E5E7EB] text-[#1F2937] hover:border-[#00A667]/40 hover:text-[#00A667]"
                }`}
              >
                {card.cta}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
