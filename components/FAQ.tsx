const faqs = [
  {
    question: "Mình có thể cải thiện giao tiếp nhanh đến mức nào?",
    answer:
      "Phần lớn học viên cảm nhận sự tự tin tăng rõ rệt sau 4-8 tuần nếu duy trì lịch học đều đặn.",
  },
  {
    question: "Người mới bắt đầu có học được không?",
    answer:
      "Có. Chúng tôi có lộ trình cho người mất gốc và bài kiểm tra đầu vào để xếp đúng trình độ.",
  },
  {
    question: "Nền tảng có lộ trình IELTS không?",
    answer:
      "Có đầy đủ. Lộ trình IELTS gồm mô phỏng Speaking, nhận xét Writing và chiến lược làm bài theo band mục tiêu.",
  },
  {
    question: "Mình có thể hủy gói bất cứ lúc nào không?",
    answer:
      "Có. Tất cả gói đều theo tháng và bạn có thể hủy trực tiếp trong trang quản lý tài khoản.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="section-spacing bg-white">
      <div className="section-container">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-sm font-semibold text-blue-600">Câu hỏi thường gặp</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Mọi thông tin bạn cần trước khi bắt đầu
          </h2>
        </div>

        <div className="mx-auto grid max-w-4xl gap-4">
          {faqs.map((item) => (
            <article key={item.question} className="soft-card p-6">
              <h3 className="text-lg font-semibold text-slate-900">{item.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
