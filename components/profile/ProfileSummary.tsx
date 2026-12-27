import Link from "next/link";
import { ROLE_LABEL, type UserRole } from "@/components/profile/AccountFrame";
import { getInitials } from "@/lib/user-display";

const HOME: Record<UserRole, { label: string; href: string }> = {
  student: { label: "Xem lớp học", href: "/dashboard/student/my-courses" },
  teacher: { label: "Xem lớp học", href: "/dashboard/teacher/classes" },
  admin: { label: "Về trang tổng quan", href: "/dashboard/admin" },
};

export default function ProfileSummary({ name, email, role }: { name: string; email: string; role: UserRole }) {
  return (
    <aside className="soft-card flex flex-col items-center p-6 text-center">
      <span
        aria-hidden="true"
        className="flex h-18 w-18 items-center justify-center rounded-full bg-primary text-[1.75rem] font-bold text-white"
      >
        {getInitials(name)}
      </span>
      <p className="mt-4 break-words text-lg font-bold text-slate-900">{name}</p>
      <p className="break-all text-sm text-slate-600">{email}</p>
      <div className="mt-4 flex gap-2">
        <span className="ui-badge bg-primary-light text-primary-hover">{ROLE_LABEL[role]}</span>
        <span className="ui-badge bg-emerald-50 text-emerald-800">Hoạt động</span>
      </div>
      <Link href={HOME[role].href} className="ui-btn ui-btn-outline mt-5 w-full">
        {HOME[role].label}
      </Link>
    </aside>
  );
}
