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
    badgeClass: "ui-badge-default",
  },
  teacher: {
    label: "Giảng viên",
    badgeClass: "ui-badge-default",
  },
  admin: {
    label: "Quản trị viên",
    badgeClass: "ui-badge-default",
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
    <aside className="soft-card h-fit p-5 sm:p-6">
      <div className="flex flex-col items-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-700">
          {name.charAt(0).toUpperCase()}
        </div>
        <p className="mt-4 text-xl font-bold tracking-tight text-slate-900">{name}</p>
        <p className="mt-1 break-all text-sm text-slate-600">{email}</p>
        <span
          className={`ui-badge mt-3 ${currentRole.badgeClass}`}
        >
          {currentRole.label}
        </span>
      </div>

      <div className="mt-6 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
        <div className="flex items-center justify-between">
          <span>Trạng thái</span>
          <span className="font-semibold text-emerald-700">Hoạt động</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span>ID tài khoản</span>
          <span className="truncate font-semibold">{accountId}</span>
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        <Link
          href={getDashboardHref(role)}
          className="ui-btn ui-btn-primary ui-btn-lg"
        >
          Về trang tổng quan
        </Link>
        {role === "student" ? (
          <Link
            href="/dashboard/student/my-courses"
            className="ui-btn ui-btn-outline ui-btn-lg"
          >
            Xem lớp học
          </Link>
        ) : null}
      </div>
    </aside>
  );
}
