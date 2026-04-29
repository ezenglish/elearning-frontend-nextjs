import Link from "next/link";

type UserRole = "student" | "teacher" | "admin";

type ProfileSummaryProps = {
  name: string;
  email: string;
  role: UserRole;
  accountId: string;
};

const roleConfig: Record<UserRole, { label: string; badgeClass: string }> = {
  student: {
    label: "Học viên",
    badgeClass: "bg-blue-100 text-blue-700 border-blue-200",
  },
  teacher: {
    label: "Giảng viên",
    badgeClass: "bg-emerald-100 text-emerald-700 border-emerald-200",
  },
  admin: {
    label: "Quản trị viên",
    badgeClass: "bg-purple-100 text-purple-700 border-purple-200",
  },
};

function getDashboardHref(role: UserRole) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "teacher") return "/dashboard/teacher";
  return "/dashboard/student";
}

export default function ProfileSummary({
  name,
  email,
  role,
  accountId,
}: ProfileSummaryProps) {
  const currentRole = roleConfig[role];

  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-700">
          {name.charAt(0).toUpperCase()}
        </div>
        <button
          type="button"
          className="mt-4 rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
        >
          Tải ảnh đại diện
        </button>
        <p className="mt-4 text-xl font-bold tracking-tight text-slate-900">{name}</p>
        <p className="mt-1 text-sm text-slate-600">{email}</p>
        <span
          className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${currentRole.badgeClass}`}
        >
          {currentRole.label}
        </span>
      </div>

      <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
        <div className="flex items-center justify-between">
          <span>Thành viên từ</span>
          <span className="font-semibold">2026</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Trạng thái</span>
          <span className="font-semibold text-emerald-600">Hoạt động</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span>ID tài khoản</span>
          <span className="truncate font-semibold">{accountId}</span>
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        <Link
          href={getDashboardHref(role)}
          className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
        >
          Về dashboard
        </Link>
        {role === "student" ? (
          <Link
            href="/courses/toeic"
            className="rounded-xl border border-slate-300 px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
          >
            Xem khóa học
          </Link>
        ) : null}
      </div>
    </aside>
  );
}

