import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import TeacherCourseList from "@/components/teacher/TeacherCourseList";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

function SchoolIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m4 6 8-4 8 4" />
      <path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2" />
      <path d="M14 22v-4a2 2 0 0 0-4 0v4" />
      <path d="M18 5v17" />
      <path d="M6 5v17" />
      <circle cx="12" cy="9" r="2" />
    </svg>
  );
}

function ClipboardCheckIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="m9 14 2 2 4-4" />
    </svg>
  );
}

function MessageSquareIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function BarChartIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

export default function TeacherDashboardPage() {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Trung tâm giảng dạy"
      subtitle="Quản lý lớp học, học viên và lịch dạy trong một nơi."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      {/* Stats row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Lớp hôm nay"
          value="3"
          hint="2 lớp TOEIC, 1 lớp Speaking."
          icon={<SchoolIcon />}
          accent="blue"
          trend="+1"
        />
        <StatCard
          label="Bài tập cần chấm"
          value="12"
          hint="Ưu tiên bài sắp đến hạn."
          icon={<ClipboardCheckIcon />}
          accent="amber"
          trend="-3"
        />
        <StatCard
          label="Tin nhắn mới"
          value="5"
          hint="Học viên đang chờ phản hồi."
          icon={<MessageSquareIcon />}
          accent="violet"
        />
        <StatCard
          label="Tỷ lệ hoàn thành"
          value="89%"
          hint="Theo dõi theo tuần."
          icon={<BarChartIcon />}
          accent="emerald"
          trend="+4%"
        />
      </div>

      {/* Classes today + Schedule */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="soft-card p-6 lg:col-span-2" id="lop-hoc">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Lớp học hôm nay</h2>
              <p className="mt-1 text-sm text-slate-500">
                Danh sách lớp và trạng thái chuẩn bị
              </p>
            </div>
            <Link
              href="/dashboard/teacher/classes"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Xem tất cả
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {[
              { title: "TOEIC 1-1 • Học viên: Minh", time: "19:30 - 20:30", status: "Sắp bắt đầu", statusColor: "amber" },
              { title: "TOEIC 0-550 • Nhóm 12", time: "20:00 - 21:30", status: "Chuẩn bị", statusColor: "blue" },
              { title: "Speaking Club • Interview", time: "21:00 - 22:00", status: "Chờ", statusColor: "slate" },
            ].map((c) => (
              <div
                key={c.title}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{c.title}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        c.statusColor === "amber"
                          ? "bg-amber-50 text-amber-600"
                          : c.statusColor === "blue"
                            ? "bg-blue-50 text-blue-600"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{c.time}</p>
                </div>
                <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700">
                  Vào lớp
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card p-6" id="lich-day">
          <h2 className="text-lg font-bold text-slate-900">Lịch dạy sắp tới</h2>
          <p className="mt-1 text-sm text-slate-500">Tổng quan trong 7 ngày.</p>
          <div className="mt-4 space-y-2">
            {[
              { day: "T2", classes: 3 },
              { day: "T3", classes: 2 },
              { day: "T4", classes: 4 },
              { day: "T5", classes: 1 },
              { day: "T6", classes: 3 },
              { day: "T7", classes: 2 },
              { day: "CN", classes: 0 },
            ].map(({ day, classes }) => (
              <div key={day} className="flex items-center gap-3">
                <span className="w-6 text-xs font-semibold text-slate-400">{day}</span>
                <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-blue-500"
                    style={{ width: `${(classes / 4) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500">{classes} lớp</span>
              </div>
            ))}
          </div>
          <Link
            href="/dashboard/teacher/schedule"
            className="mt-5 block w-full rounded-xl border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700"
          >
            Xem lịch chi tiết
          </Link>
        </section>
      </div>

      {/* Students overview + Assignments */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="hoc-vien">
          <h2 className="text-lg font-bold text-slate-900">Tổng quan học viên</h2>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi học viên có nguy cơ tụt nhịp.
          </p>
          <div className="mt-4 space-y-2.5">
            {[
              { name: "Anh K.", meta: "Bỏ lỡ 2 buổi", risk: "high" },
              { name: "Minh T.", meta: "Cần review bài viết", risk: "medium" },
              { name: "Linh P.", meta: "Đang tăng tốc Part 7", risk: "low" },
              { name: "Huy N.", meta: "Chưa hoàn thành quiz", risk: "medium" },
            ].map((s) => (
              <div key={s.name} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3">
                <div className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl text-xs font-bold text-white ${
                    s.risk === "high" ? "bg-red-400" : s.risk === "medium" ? "bg-amber-400" : "bg-emerald-400"
                  }`}>
                    {s.name.slice(0, 1)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                    <p className="text-xs text-slate-400">{s.meta}</p>
                  </div>
                </div>
                <button className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-blue-300 hover:text-blue-700">
                  Chi tiết
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card p-6" id="bai-tap">
          <h2 className="text-lg font-bold text-slate-900">Duyệt bài tập</h2>
          <p className="mt-1 text-sm text-slate-500">
            Hàng chờ chấm và phản hồi bài tập.
          </p>
          <div className="mt-4 space-y-2.5">
            {[
              { title: "Part 5 Quiz - Nhóm 12", count: 8, due: "Hôm nay" },
              { title: "Writing Essay - Minh T.", count: 1, due: "Ngày mai" },
              { title: "Part 7 Test - Nhóm 9", count: 5, due: "23/06" },
            ].map((a) => (
              <div key={a.title} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{a.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{a.count} bài • Hạn: {a.due}</p>
                </div>
                <span className="flex-shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-600">
                  {a.count}
                </span>
              </div>
            ))}
          </div>
          <button className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
            Mở hàng chờ chấm
          </button>
        </section>
      </div>

      {/* Course content + Stats */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Thống kê & doanh thu</h2>
          <p className="mt-1 text-sm text-slate-500">
            Tổng quan hiệu quả giảng dạy.
          </p>
          <div className="mt-5 space-y-4">
            {[
              { label: "Tỷ lệ hoàn thành", value: 89, color: "emerald" },
              { label: "Học viên đang học", value: 76, color: "blue" },
              { label: "Bài tập đúng hạn", value: 62, color: "amber" },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>{label}</span>
                  <span>{value}%</span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100">
                  <div
                    className={`h-2 rounded-full ${
                      color === "emerald"
                        ? "bg-emerald-500"
                        : color === "blue"
                          ? "bg-blue-500"
                          : "bg-amber-400"
                    }`}
                    style={{ width: `${value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
            <p className="text-xs text-slate-400">Doanh thu tháng này</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">12.500.000 ₫</p>
            <p className="mt-0.5 text-xs text-emerald-600 font-semibold">↑ +18% so với tháng trước</p>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
