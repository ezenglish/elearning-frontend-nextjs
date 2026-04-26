import DashboardLayout from "@/components/dashboard/Layout";
import type { SidebarItem } from "@/components/dashboard/Sidebar";
import StatCard from "@/components/dashboard/StatCard";

const sidebarItems: SidebarItem[] = [
  { label: "Tổng quan", href: "/dashboard/student" },
  { label: "Khóa học của tôi", href: "/dashboard/student#khoa-hoc" },
  { label: "Tiến độ", href: "/dashboard/student#tien-do" },
  { label: "Chứng chỉ", href: "/dashboard/student#chung-chi" },
  { label: "Hồ sơ", href: "/dashboard/student#ho-so" },
];

export default function StudentDashboardPage() {
  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Trung tâm học tập"
      subtitle="Theo dõi tiến độ và tiếp tục lộ trình của bạn."
      sidebarItems={sidebarItems}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Chuỗi ngày học" value="12 ngày" hint="Duy trì đều để bứt phá." />
        <StatCard label="Bài học đã hoàn thành" value="24" hint="Tuần này +6 bài." />
        <StatCard label="Mức độ tự tin" value="+32%" hint="Tăng nhờ luyện nói hằng ngày." />
        <StatCard label="Mục tiêu TOEIC" value="550+" hint="Lộ trình đang đúng hướng." />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="soft-card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Tiếp tục học</h2>
          <p className="mt-1 text-sm text-slate-600">
            Quay lại bài học gần nhất và duy trì nhịp học mỗi ngày.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              { title: "TOEIC Part 5: Ngữ pháp nền tảng", meta: "Bài 08 • 12 phút" },
              { title: "Từ vựng chủ đề Công việc", meta: "Bài 05 • 9 phút" },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                <p className="mt-2 text-xs text-slate-500">{item.meta}</p>
                <button className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700">
                  Vào học
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Lịch học sắp tới</h2>
          <p className="mt-1 text-sm text-slate-600">Nhắc bạn không bỏ lỡ buổi quan trọng.</p>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            <li className="flex items-start justify-between gap-3">
              <span>Workshop luyện nói</span>
              <span className="text-xs text-slate-500">T2 • 19:30</span>
            </li>
            <li className="flex items-start justify-between gap-3">
              <span>Thi thử TOEIC</span>
              <span className="text-xs text-slate-500">T5 • 20:00</span>
            </li>
            <li className="flex items-start justify-between gap-3">
              <span>Chữa đề Part 7</span>
              <span className="text-xs text-slate-500">CN • 09:00</span>
            </li>
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="tien-do">
          <h2 className="text-lg font-bold text-slate-900">Theo dõi tiến độ</h2>
          <p className="mt-1 text-sm text-slate-600">
            Biểu đồ sẽ hiển thị theo tuần (placeholder).
          </p>
          <div className="mt-4 h-40 rounded-2xl border border-slate-200 bg-slate-50" />
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Hoạt động gần đây</h2>
          <p className="mt-1 text-sm text-slate-600">Những hành động mới nhất của bạn.</p>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            <li>✓ Hoàn thành quiz Part 5 (8/10)</li>
            <li>✓ Tham gia phòng luyện nói chủ đề “Interview”</li>
            <li>✓ Cập nhật mục tiêu TOEIC 550+</li>
          </ul>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="chung-chi">
          <h2 className="text-lg font-bold text-slate-900">Chứng chỉ</h2>
          <p className="mt-1 text-sm text-slate-600">
            Chứng chỉ sẽ xuất hiện khi bạn hoàn thành lộ trình.
          </p>
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
            Chưa có chứng chỉ. Hãy tiếp tục học để đạt mốc chứng nhận.
          </div>
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Gợi ý cho bạn</h2>
          <p className="mt-1 text-sm text-slate-600">
            Khóa học phù hợp với mục tiêu hiện tại.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {["TOEIC 0-550: Nền tảng", "Luyện Part 7: Tăng tốc"].map((title) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-semibold text-slate-900">{title}</p>
                <button className="mt-3 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700">
                  Xem chi tiết
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

