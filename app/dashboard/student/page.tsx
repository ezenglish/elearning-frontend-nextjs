import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

function FlameIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function ZapIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function TargetIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

export default function StudentDashboardPage() {
  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Trung tâm học tập"
      subtitle="Theo dõi tiến độ và tiếp tục lộ trình của bạn."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      {/* Stats row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Chuỗi ngày học"
          value="12 ngày"
          hint="Duy trì đều để bứt phá."
          icon={<FlameIcon />}
          accent="amber"
          trend="+3 ngày"
        />
        <StatCard
          label="Bài học hoàn thành"
          value="24"
          hint="Tuần này +6 bài."
          icon={<CheckCircleIcon />}
          accent="emerald"
          trend="+6"
        />
        <StatCard
          label="Mức độ tự tin"
          value="+32%"
          hint="Tăng nhờ luyện nói hằng ngày."
          icon={<ZapIcon />}
          accent="violet"
          trend="+8%"
        />
        <StatCard
          label="Mục tiêu TOEIC"
          value="550+"
          hint="Lộ trình đang đúng hướng."
          icon={<TargetIcon />}
          accent="blue"
        />
      </div>

      {/* Continue learning + Schedule */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="soft-card p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Tiếp tục học</h2>
          <p className="mt-1 text-sm text-slate-500">
            Quay lại bài học gần nhất và duy trì nhịp học mỗi ngày.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              { title: "TOEIC Part 5: Ngữ pháp nền tảng", meta: "Bài 08 • 12 phút", progress: 68, accent: "border-l-[#00A667]" },
              { title: "Từ vựng chủ đề Công việc", meta: "Bài 05 • 9 phút", progress: 45, accent: "border-l-[#2B6BF3]" },
            ].map((item) => (
              <div key={item.title} className={`rounded-2xl border border-[#E5E7EB] bg-white p-5 border-l-[5px] ${item.accent}`}>
                <p className="text-sm font-semibold text-[#1F2937]">{item.title}</p>
                <p className="mt-1.5 text-xs text-[#9CA3AF]">{item.meta}</p>
                {/* Progress bar */}
                <div className="mt-3 h-1.5 w-full rounded-full bg-[#F0F0F0]">
                  <div
                    className="h-1.5 rounded-full bg-[#00A667] transition-all"
                    style={{ width: `${item.progress}%` }}
                  />
                </div>
                <p className="mt-1 text-right text-xs text-[#9CA3AF]">{item.progress}%</p>
                <button className="mt-4 rounded-xl bg-[#00A667] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#00A667]/20 transition hover:bg-[#008A56]">
                  Vào học
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Lịch học sắp tới</h2>
          <p className="mt-1 text-sm text-slate-500">Nhắc bạn không bỏ lỡ buổi quan trọng.</p>
          <ul className="mt-4 space-y-3">
            {[
              { subject: "Part 6 - Text Completion", date: "22/06", time: "19:00" },
              { subject: "Part 5 - Relative Clause", date: "25/06", time: "19:00" },
            ].map((s) => (
              <li key={s.subject} className="flex items-start justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] p-3">
                <span className="text-sm font-medium text-[#1F2937]">{s.subject}</span>
                <div className="flex-shrink-0 text-right">
                  <p className="text-xs font-semibold text-slate-500">{s.date}</p>
                  <p className="text-xs text-slate-400">{s.time}</p>
                </div>
              </li>
            ))}
          </ul>
          <Link
            href="/dashboard/student/schedule"
            className="mt-4 block w-full rounded-xl bg-[#00A667] px-4 py-2 text-center text-sm font-semibold text-white shadow-sm shadow-[#00A667]/20 transition hover:bg-[#008A56]"
          >
            Xem lịch học
          </Link>
        </section>
      </div>

      {/* Progress + Activity */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="tien-do">
          <h2 className="text-lg font-bold text-slate-900">Theo dõi tiến độ</h2>
          <p className="mt-1 text-sm text-slate-500">
            Tiến độ học tập theo tuần.
          </p>
          <div className="mt-5 space-y-3">
            {[
              { label: "Ngữ pháp", value: 72, color: "bg-[#00A667]" },
              { label: "Từ vựng", value: 58, color: "bg-[#2B6BF3]" },
              { label: "Kỹ năng nghe", value: 44, color: "bg-[#F59E0B]" },
              { label: "Đọc hiểu", value: 85, color: "bg-[#00A667]" },
            ].map((p) => (
              <div key={p.label}>
                <div className="flex justify-between text-xs font-medium text-[#6B7280]">
                  <span>{p.label}</span>
                  <span>{p.value}%</span>
                </div>
                <div className="mt-1 h-2 w-full rounded-full bg-[#F0F0F0]">
                  <div
                    className={`h-2 rounded-full ${p.color} transition-all`}
                    style={{ width: `${p.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Hoạt động gần đây</h2>
          <p className="mt-1 text-sm text-slate-500">Những hành động mới nhất của bạn.</p>
          <ul className="mt-4 space-y-2.5">
            {[
              { icon: "✅", text: "Hoàn thành quiz Part 5 (8/10)", time: "2 giờ trước" },
              { icon: "🎙️", text: "Tham gia phòng luyện nói \"Interview\"", time: "Hôm qua" },
              { icon: "🎯", text: "Cập nhật mục tiêu TOEIC 550+", time: "2 ngày trước" },
            ].map((a, i) => (
              <li key={i} className="flex items-start gap-3 rounded-xl border border-[#E5E7EB] p-3">
                <span className="text-base">{a.icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-700">{a.text}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{a.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Certificates + Suggestions */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="chung-chi">
          <h2 className="text-lg font-bold text-slate-900">Chứng chỉ</h2>
          <p className="mt-1 text-sm text-slate-500">
            Chứng chỉ sẽ xuất hiện khi bạn hoàn thành lộ trình.
          </p>
          <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-10 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300">
              <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
            </svg>
            <p className="mt-3 text-sm text-slate-400">Chưa có chứng chỉ nào</p>
            <p className="mt-1 text-xs text-slate-400">Hãy tiếp tục học để đạt mốc chứng nhận</p>
          </div>
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Gợi ý cho bạn</h2>
          <p className="mt-1 text-sm text-slate-500">
            Khóa học phù hợp với mục tiêu hiện tại.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { title: "TOEIC 0-550: Nền tảng", tag: "Phổ biến", tagColor: "bg-[#00A667]/10 text-[#00A667]" },
              { title: "Luyện Part 7: Tăng tốc", tag: "Mới", tagColor: "bg-[#F59E0B]/10 text-[#F59E0B]" },
            ].map(({ title, tag, tagColor }) => (
              <div key={title} className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#1F2937]">{title}</p>
                  <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${tagColor}`}>
                    {tag}
                  </span>
                </div>
                <button className="mt-3 rounded-xl border border-[#E5E7EB] px-4 py-2 text-sm font-semibold text-[#1F2937] transition hover:border-[#00A667]/40 hover:text-[#00A667]">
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
