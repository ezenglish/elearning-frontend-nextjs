const featureAccents = [
  {
    border: "border-l-[#00A667]",
    icon: "bg-[#00A667]/10 text-[#00A667]",
  },
  {
    border: "border-l-[#2B6BF3]",
    icon: "bg-[#2B6BF3]/10 text-[#2B6BF3]",
  },
  {
    border: "border-l-[#F59E0B]",
    icon: "bg-[#F59E0B]/10 text-[#F59E0B]",
  },
  {
    border: "border-l-[#00A667]",
    icon: "bg-[#00A667]/10 text-[#00A667]",
  },
];

const features = [
  {
    title: "Phòng luyện nói trực tiếp",
    description:
      "Luyện phản xạ cùng giảng viên và bạn học trong các phiên hội thoại có định hướng mỗi ngày.",
    icon: "🎙️",
  },
  {
    title: "AI sửa phát âm thông minh",
    description:
      "Nhận phản hồi tức thì về phát âm, ngữ điệu và độ trôi chảy ngay khi bạn nói.",
    icon: "🤖",
  },
  {
    title: "Lộ trình học có cấu trúc",
    description:
      "Theo sát mục tiêu Ngữ pháp, IELTS, Business English và nhiều kỹ năng quan trọng khác.",
    icon: "🧭",
  },
  {
    title: "Báo cáo tiến bộ rõ ràng",
    description:
      "Theo dõi từ vựng, độ tự tin và mức sẵn sàng thi qua dashboard trực quan.",
    icon: "📈",
  },
];

export default function Features() {
  return (
    <section id="features" className="section-spacing bg-white">
      <div className="section-container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#00A667]">Vì sao chọn chúng tôi</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1F2937] sm:text-4xl">
            Mọi thứ bạn cần để tiến bộ nhanh và bền vững
          </h2>
          <p className="mt-4 text-[#6B7280]">
            Thiết kế cho người học hiện đại muốn kết quả thực tế, sự tự tin khi giao
            tiếp và trải nghiệm học tập cao cấp.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {features.map((item, i) => {
            const accent = featureAccents[i % featureAccents.length];
            return (
              <article
                key={item.title}
                className={`edtech-card border-l-[5px] ${accent.border} p-6`}
              >
                <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl text-xl ${accent.icon}`}>
                  {item.icon}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-[#1F2937]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B7280]">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
