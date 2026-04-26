import Image from "next/image";

export default function LearningExperience() {
  return (
    <section className="section-spacing">
      <div className="section-container grid items-center gap-8 lg:grid-cols-2">
        <div className="relative">
          <div className="soft-card overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1571260899304-425eee4c7efc?q=80&w=1200&auto=format&fit=crop"
              alt="Trải nghiệm lớp học trực tuyến"
              width={1200}
              height={800}
              className="h-[420px] w-full object-cover"
            />
          </div>
          <div className="soft-card absolute -right-2 -top-5 p-4 sm:-right-5">
            <p className="text-xs text-slate-500">Hiệu suất lớp học trực tiếp</p>
            <p className="text-lg font-bold text-slate-900">98% mức độ tương tác</p>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-blue-600">Trải nghiệm học tập</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Cảm giác như được kèm riêng, nhưng ở quy mô trực tuyến
          </h2>
          <p className="mt-4 text-slate-600">
            Mỗi bài học kết hợp video tương tác, tình huống luyện nói trực tiếp và
            sửa lỗi ngay lập tức giúp bạn giao tiếp tự nhiên trong cuộc sống và công
            việc.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            <li>✓ Tình huống giao tiếp thực tế và role-play theo chủ đề</li>
            <li>✓ Kế hoạch học cá nhân theo trình độ và mục tiêu</li>
            <li>✓ Workshop trực tiếp hằng tuần với giảng viên chứng chỉ</li>
          </ul>

          <button className="mt-7 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700">
            Đặt lịch kiểm tra trình độ miễn phí
          </button>
        </div>
      </div>
    </section>
  );
}
