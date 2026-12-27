import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "Mình có thể cải thiện giao tiếp nhanh đến mức nào?",
    answer:
      "Tùy trình độ ban đầu và thời gian bạn dành cho việc học. Học đều và làm đủ bài tập sau mỗi buổi sẽ giúp bạn tiến bộ chắc hơn.",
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
    question: "Muốn đổi hoặc dừng khóa học thì làm thế nào?",
    answer:
      "Bạn nhắn cho chúng tôi qua Facebook để được tư vấn theo khóa học đã đăng ký.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="section-spacing scroll-mt-20 bg-slate-50">
      <div className="section-container grid gap-8">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
          Câu hỏi thường gặp
        </h2>
        <div className="divide-y divide-border rounded-2xl border border-border bg-white">
          {faqs.map((item) => (
            <details key={item.question} className="group px-5 sm:px-6">
              <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-4 font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-5 leading-relaxed text-slate-600">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
