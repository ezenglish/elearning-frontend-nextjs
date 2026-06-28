import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import StatCard from "@/components/dashboard/StatCard";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";

export default function TeacherDashboardPage() {
  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Trung tâm giảng dạy"
      subtitle="Quản lý lớp học, học viên và lịch dạy trong một nơi."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Lớp hôm nay" value="3" hint="2 lớp TOEIC, 1 lớp Speaking." />
        <StatCard label="Bài tập cần chấm" value="12" hint="Ưu tiên bài sắp đến hạn." />
        <StatCard label="Tin nhắn mới" value="5" hint="Học viên đang chờ phản hồi." />
        <StatCard label="Tỷ lệ hoàn thành" value="89%" hint="Theo dõi theo tuần." />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="soft-card p-6 lg:col-span-2" id="lop-hoc">
          <h2 className="text-lg font-bold text-slate-900">Lớp học hôm nay</h2>
          <p className="mt-1 text-sm text-slate-600">
            Danh sách lớp và trạng thái chuẩn 
          </p>
          <div className="mt-5 space-y-3">
            {[
              { title: "TOEIC 1-1 • Học viên: Minh", time: "19:30 - 20:30" },
              { title: "TOEIC 0-550 • Nhóm 12", time: "20:00 - 21:30" },
              { title: "Speaking Club • Interview", time: "21:00 - 22:00" },
            ].map((c) => (
              <div
                key={c.title}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{c.title}</p>
                  <p className="mt-1 text-xs text-slate-500">{c.time}</p>
                </div>
                <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700">
                  Vào lớp
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card p-6" id="lich-day">
          <h2 className="text-lg font-bold text-slate-900">Lịch dạy sắp tới</h2>
          <p className="mt-1 text-sm text-slate-600">Tổng quan trong 7 ngày.</p>
          <div className="mt-4 h-40 rounded-2xl border border-slate-200 bg-slate-50" />
          <Link
            href="/dashboard/teacher/schedule"
            className="mt-4 block w-full rounded-xl border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
          >
            Xem lịch chi tiết
          </Link>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="hoc-vien">
          <h2 className="text-lg font-bold text-slate-900">Tổng quan học viên</h2>
          <p className="mt-1 text-sm text-slate-600">
            Theo dõi học viên có nguy cơ tụt nhịp.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { name: "Anh K.", meta: "Nguy cơ: bỏ lỡ 2 buổi" },
              { name: "Minh T.", meta: "Cần review bài viết" },
              { name: "Linh P.", meta: "Tăng tốc Part 7" },
              { name: "Huy N.", meta: "Chưa hoàn thành quiz" },
            ].map((s) => (
              <div key={s.name} className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                <p className="mt-1 text-xs text-slate-500">{s.meta}</p>
                <button className="mt-3 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700">
                  Xem chi tiết
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="soft-card p-6" id="bai-tap">
          <h2 className="text-lg font-bold text-slate-900">Duyệt bài tập</h2>
          <p className="mt-1 text-sm text-slate-600">
            Placeholder cho hàng chờ chấm và phản hồi.
          </p>
          <div className="mt-4 h-40 rounded-2xl border border-slate-200 bg-slate-50" />
          <button className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
            Mở hàng chờ chấm
          </button>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="noi-dung">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Nội dung khóa học</h2>
              <p className="mt-1 text-sm text-slate-600">
                Quản lý module, bài học và tài liệu.
              </p>
            </div>
            <Link
              href="/dashboard/teacher/courses/create"
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
            >
              Tạo khóa học mới
            </Link>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {["TOEIC 0-550", "TOEIC 1-1", "Speaking Club", "IELTS 7.0+"].map(
              (c) => (
                <div key={c} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-sm font-semibold text-slate-900">{c}</p>
                  <p className="mt-1 text-xs text-slate-500">Cập nhật gần đây: hôm nay</p>
                  <button className="mt-3 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700">
                    Quản lý
                  </button>
                </div>
              )
            )}
          </div>
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Thống kê & doanh thu</h2>
          <p className="mt-1 text-sm text-slate-600">
            Placeholder cho biểu đồ và KPI.
          </p>
          <div className="mt-4 h-40 rounded-2xl border border-slate-200 bg-slate-50" />
        </section>
      </div>
    </DashboardLayout>
  );
}

