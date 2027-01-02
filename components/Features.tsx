import { BarChart3, CalendarDays, Layers } from "lucide-react";
import { TONES } from "@/constants/tones";

const modes = [
  {
    title: "Thi thử",
    solid: true,
    lead: "Làm như thi thật, có tính giờ.",
    points: ["Cả đề 200 câu trong 120 phút", "Hoặc chỉ thi Listening, chỉ thi Reading", "Có kết quả sau khi nộp bài"],
  },
  {
    title: "Luyện tập",
    solid: false,
    lead: "Đi chậm và hiểu từng câu.",
    points: ["Chọn riêng Part bạn muốn luyện", "Xem đáp án và lời giải ngay sau mỗi câu", "Không giới hạn thời gian"],
  },
];

const features = [
  {
    title: "Lớp học có lịch rõ ràng",
    description:
      "Xem buổi học sắp tới, vào phòng học trực tuyến, tải tài liệu và làm bài tập của từng buổi.",
    icon: CalendarDays,
    tone: TONES.class,
  },
  {
    title: "Từ vựng qua 5 cách học",
    description:
      "Lật thẻ, trắc nghiệm, gõ lại từ, ghép cặp và kiểm tra trên cùng một bộ từ.",
    icon: Layers,
    tone: TONES.words,
  },
  {
    title: "Kết quả theo từng Part",
    description:
      "Sau mỗi bài thi, bạn thấy tỉ lệ đúng của từng Part để biết cần ôn gì.",
    icon: BarChart3,
    tone: TONES.review,
  },
];

export default function Features() {
  return (
    <section id="features" className="section-spacing bg-slate-50">
      <div className="section-container">
        <h2 className="landing-title">Hai cách luyện một đề TOEIC</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2 md:gap-6">
          {modes.map((mode) => (
            <div
              key={mode.title}
              data-tone="orange"
              className={`rounded-2xl p-6 lg:p-8 ${mode.solid ? "bg-primary text-white" : "bg-tone-soft text-slate-900"}`}
            >
              <h3 className="text-xl font-bold">{mode.title}</h3>
              <p className="mt-1">{mode.lead}</p>
              <ul className={`mt-5 list-disc space-y-2 pl-5 ${mode.solid ? "marker:text-white" : "marker:text-tone-strong"}`}>
                {mode.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <ul className="mt-10 grid gap-8 md:grid-cols-3">
          {features.map(({ title, description, icon: Icon, tone }) => (
            <li key={title} data-tone={tone}>
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-tone-soft text-tone">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-lg font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-slate-600">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
