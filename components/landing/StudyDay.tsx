import { ClipboardList, Layers, RotateCcw, Video } from "lucide-react";
import { TONES } from "@/constants/tones";

/** `size` follows the time each one takes: the class is the long block of the day. */
const DAY = [
  {
    time: "Buổi sáng",
    tone: TONES.words,
    icon: Layers,
    title: "Ôn 20 từ vựng",
    detail: "Lật thẻ những từ đã tới lúc ôn lại, khoảng 5 phút.",
    size: "py-4",
  },
  {
    time: "Buổi trưa",
    tone: TONES.exam,
    icon: ClipboardList,
    title: "Luyện một Part TOEIC",
    detail: "Có đáp án và lời giải ngay sau mỗi câu.",
    size: "py-4 sm:py-6",
  },
  {
    time: "Buổi tối",
    tone: TONES.class,
    icon: Video,
    title: "Vào lớp với giảng viên",
    detail: "Mở phòng học trực tuyến và tài liệu ngay từ lịch học.",
    size: "py-4 sm:py-10",
  },
  {
    time: "Cuối ngày",
    tone: TONES.review,
    icon: RotateCcw,
    title: "Làm lại câu sai",
    detail: "Câu làm sai được gom sẵn, làm đến khi đúng.",
    size: "py-4",
  },
];

/** What a learner does here in one day, drawn like one column of a calendar. */
export default function StudyDay() {
  return (
    <div>
      <h2 className="font-semibold">Một ngày học có thể như thế này</h2>
      <ol className="mt-4 space-y-2">
        {DAY.map(({ time, tone, icon: Icon, title, detail, size }) => (
          <li key={time} className="grid gap-1.5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-3">
            <p className="text-sm text-blue-100 max-sm:mt-2 sm:border-t sm:border-white/25 sm:pt-2">{time}</p>
            <div data-tone={tone} className={`flex items-center gap-4 rounded-xl bg-tone-soft px-4 sm:px-5 ${size}`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-tone text-white">
                <Icon className="h-5.5 w-5.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-700">{detail}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
