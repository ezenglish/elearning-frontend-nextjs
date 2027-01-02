import Image from "next/image";
import { Check } from "lucide-react";
import { CONTACT_URL } from "@/constants/contact";

export default function LearningExperience() {
  return (
    <section className="section-spacing bg-white">
      <div className="section-container grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
        <div className="relative">
          <div className="soft-card overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1571260899304-425eee4c7efc?q=80&w=1200&auto=format&fit=crop"
              alt="Học viên trong lớp học, một bạn đứng ôm sách"
              width={1200}
              height={800}
              sizes="(max-width: 1023px) 100vw, 576px"
              className="aspect-[3/2] w-full object-cover"
            />
          </div>
        </div>

        <div>
          <h2 className="landing-title">
            Như được kèm riêng, ở lớp học trực tuyến
          </h2>
          <p className="mt-4 text-slate-600">
            Mỗi bài học kết hợp video tương tác, tình huống luyện nói trực tiếp và
            sửa lỗi ngay lập tức.
          </p>

          <ul className="mt-6 space-y-4 text-slate-900">
            <li className="flex gap-2.5"><Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />Tình huống giao tiếp thực tế theo chủ đề</li>
            <li className="flex gap-2.5"><Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />Kế hoạch học cá nhân theo trình độ và mục tiêu</li>
            <li className="flex gap-2.5"><Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />Workshop trực tiếp hằng tuần với giảng viên</li>
          </ul>

          <a href={CONTACT_URL} target="_blank" rel="noopener noreferrer" className="ui-btn ui-btn-outline mt-7">
            Đặt lịch kiểm tra trình độ
          </a>
        </div>
      </div>
    </section>
  );
}
