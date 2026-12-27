import { BarChart3, CalendarDays, Layers } from "lucide-react";

const parts = [
  { no: 1, name: "Mô tả tranh", count: 6 },
  { no: 2, name: "Hỏi và đáp", count: 25 },
  { no: 3, name: "Hội thoại ngắn", count: 39 },
  { no: 4, name: "Bài nói ngắn", count: 30 },
  { no: 5, name: "Hoàn thành câu", count: 30 },
  { no: 6, name: "Hoàn thành đoạn văn", count: 16 },
  { no: 7, name: "Đọc hiểu", count: 54 },
];

const features = [
  {
    title: "Lớp học có lịch rõ ràng",
    description:
      "Xem buổi học sắp tới, vào phòng học trực tuyến, tải tài liệu và làm bài tập của từng buổi.",
    icon: CalendarDays,
  },
  {
    title: "Từ vựng qua 5 cách học",
    description:
      "Lật thẻ, trắc nghiệm, gõ lại từ, ghép cặp và kiểm tra trên cùng một bộ từ.",
    icon: Layers,
  },
  {
    title: "Kết quả theo từng part",
    description:
      "Sau mỗi bài thi, bạn thấy điểm Listening, Reading và tỉ lệ đúng của từng part để biết cần ôn gì.",
    icon: BarChart3,
  },
];

function PartList({ title, items }: { title: string; items: typeof parts }) {
  return (
    <div>
      <h4 className="font-semibold text-slate-900">
        {title}: {items.reduce((sum, item) => sum + item.count, 0)} câu
      </h4>
      <ul className="mt-3 divide-y divide-border border-y border-border">
        {items.map((part) => (
          <li key={part.no} className="flex items-baseline gap-4 py-2.5 text-sm">
            <span className="w-12 shrink-0 font-semibold text-primary-hover">Part {part.no}</span>
            <span className="flex-1 text-slate-800">{part.name}</span>
            <span className="tabular-nums text-slate-600">{part.count} câu</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Features() {
  return (
    <section id="features" className="section-spacing bg-white">
      <div className="section-container">
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Mọi thứ bạn cần để tiến bộ nhanh và bền vững
        </h2>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Luyện đủ 7 part TOEIC</h3>
            <p className="mt-2 max-w-xl text-slate-600">
              Thi thử cả đề trong 120 phút, hoặc chọn riêng part bạn muốn luyện và xem
              giải thích từng câu.
            </p>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <PartList title="Listening" items={parts.slice(0, 4)} />
              <PartList title="Reading" items={parts.slice(4)} />
            </div>
          </div>

          <ul className="space-y-7">
            {features.map(({ title, description, icon: Icon }) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary-hover">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                  <p className="mt-1 leading-relaxed text-slate-600">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
