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
    title: "Kết quả theo từng Part",
    description:
      "Sau mỗi bài thi, bạn thấy tỉ lệ đúng của từng Part để biết cần ôn gì.",
    icon: BarChart3,
  },
];

function PartList({ title, items }: { title: string; items: typeof parts }) {
  return (
    <div className="soft-card p-6">
      <h3 className="text-lg font-bold text-slate-900">{title}</h3>
      <ul className="mt-2 divide-y divide-border">
        {items.map((part) => (
          <li key={part.no} className="flex items-baseline gap-4 py-2.5">
            <span className="w-14 shrink-0 font-bold text-slate-900">Part {part.no}</span>
            <span className="flex-1 text-slate-800">{part.name}</span>
            <span className="text-sm tabular-nums text-slate-600">{part.count} câu</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Features() {
  return (
    <section id="features" className="section-spacing bg-slate-50">
      <div className="section-container">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Luyện đủ 7 Part TOEIC</h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          Thi thử cả đề trong 120 phút, hoặc chọn riêng Part bạn muốn luyện và xem giải thích từng câu.
        </p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <PartList title="Listening" items={parts.slice(0, 4)} />
          <PartList title="Reading" items={parts.slice(4)} />
        </div>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <li key={title}>
              <Icon className="h-7 w-7 text-primary-hover" aria-hidden="true" />
              <h3 className="mt-2 text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-slate-600">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
