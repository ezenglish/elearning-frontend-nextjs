import DashboardLayout from "@/components/dashboard/Layout";
import type { SidebarItem } from "@/components/dashboard/Sidebar";
import StatCard from "@/components/dashboard/StatCard";

const sidebarItems: SidebarItem[] = [
  { label: "Tổng quan", href: "/dashboard/admin" },
  { label: "Người dùng", href: "/dashboard/admin#nguoi-dung" },
  { label: "Khóa học", href: "/dashboard/admin#khoa-hoc" },
  { label: "Doanh thu", href: "/dashboard/admin#doanh-thu" },
  { label: "Đơn hàng", href: "/dashboard/admin#don-hang" },
  { label: "Cài đặt hệ thống", href: "/dashboard/admin#cai-dat" },
];

export default function AdminDashboardPage() {
  return (
    <DashboardLayout
      requiredRole="admin"
      roleLabel="Quản trị viên"
      title="Trung tâm quản trị"
      subtitle="Theo dõi hệ thống, người dùng và hiệu suất nền tảng."
      sidebarItems={sidebarItems}
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Người dùng" value="12.480" hint="+120 hôm nay" />
        <StatCard label="Đăng ký mới" value="84" hint="24 giờ gần nhất" />
        <StatCard label="Doanh thu" value="128.500.000đ" hint="Tháng hiện tại" />
        <StatCard label="Đơn hàng" value="312" hint="Tỷ lệ thành công 98%" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="soft-card p-6 lg:col-span-2" id="doanh-thu">
          <h2 className="text-lg font-bold text-slate-900">Tổng quan doanh thu</h2>
          <p className="mt-1 text-sm text-slate-600">
            Placeholder biểu đồ doanh thu theo ngày/tuần/tháng.
          </p>
          <div className="mt-4 h-48 rounded-2xl border border-slate-200 bg-slate-50" />
        </section>

        <section className="soft-card p-6">
          <h2 className="text-lg font-bold text-slate-900">Phân tích nền tảng</h2>
          <p className="mt-1 text-sm text-slate-600">KPI cốt lõi (placeholder).</p>
          <ul className="mt-4 space-y-3 text-sm text-slate-700">
            <li>✓ Tỷ lệ hoàn thành bài học: 63%</li>
            <li>✓ Tỷ lệ quay lại 7 ngày: 41%</li>
            <li>✓ Thời lượng học trung bình: 18 phút/ngày</li>
          </ul>
          <button className="mt-5 w-full rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700">
            Xem báo cáo chi tiết
          </button>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="nguoi-dung">
          <h2 className="text-lg font-bold text-slate-900">Quản lý người dùng</h2>
          <p className="mt-1 text-sm text-slate-600">
            Placeholder danh sách người dùng và phân quyền.
          </p>
          <div className="mt-4 h-40 rounded-2xl border border-slate-200 bg-slate-50" />
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700">
              Thêm người dùng
            </button>
            <button className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700">
              Xuất danh sách
            </button>
          </div>
        </section>

        <section className="soft-card p-6" id="khoa-hoc">
          <h2 className="text-lg font-bold text-slate-900">Thống kê khóa học</h2>
          <p className="mt-1 text-sm text-slate-600">
            Placeholder số lượng khóa, bài học, mức độ hoàn thành.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {[
              { label: "Khóa học đang mở", value: "18" },
              { label: "Bài học", value: "420" },
              { label: "Giảng viên", value: "26" },
              { label: "Tỷ lệ hoàn thành", value: "63%" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {item.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="soft-card p-6" id="don-hang">
          <h2 className="text-lg font-bold text-slate-900">Đơn hàng</h2>
          <p className="mt-1 text-sm text-slate-600">
            Placeholder quản lý thanh toán, hoàn tiền, đối soát.
          </p>
          <div className="mt-4 h-40 rounded-2xl border border-slate-200 bg-slate-50" />
        </section>

        <section className="soft-card p-6" id="cai-dat">
          <h2 className="text-lg font-bold text-slate-900">Cài đặt hệ thống</h2>
          <p className="mt-1 text-sm text-slate-600">
            Placeholder cấu hình nền tảng và bảo mật.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {["Vai trò & quyền", "Cấu hình email", "Bảo mật", "Giao diện"].map(
              (label) => (
                <button
                  key={label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 text-left text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
                >
                  {label}
                </button>
              )
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

