import Image from "next/image";
import { Check } from "lucide-react";
import { CONTACT_URL } from "@/constants/contact";

export default function LearningExperience() {
  return (
    <section className="section-spacing border-y border-border bg-slate-50">
      <div className="section-container grid items-center gap-8 lg:grid-cols-2">
        <div className="relative">
          <div className="soft-card overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1571260899304-425eee4c7efc?q=80&w=1200&auto=format&fit=crop"
              alt="Trải nghiệm lớp học trực tuyến"
              width={1200}
              height={800}
              className="aspect-[3/2] w-full object-cover"
            />
          </div>
        </div>

        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Cảm giác như được kèm riêng, nhưng ở quy mô trực tuyến
          </h2>
          <p className="mt-4 text-slate-600">
            Mỗi bài học kết hợp video tương tác, tình huống luyện nói trực tiếp và
            sửa lỗi ngay lập tức giúp bạn giao tiếp tự nhiên trong cuộc sống và công
            việc.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />Tình huống giao tiếp thực tế và role-play theo chủ đề</li>
            <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />Kế hoạch học cá nhân theo trình độ và mục tiêu</li>
            <li className="flex gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />Workshop trực tiếp hằng tuần với giảng viên chứng chỉ</li>
          </ul>

          <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="btn-primary mt-7 h-12">
            Đặt lịch kiểm tra trình độ miễn phí
          </a>
        </div>
      </div>
    </section>
  );
}
