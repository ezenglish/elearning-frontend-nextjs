import Link from "next/link";
import { homeHref } from "@/constants/dashboard-nav";
import { mainArea, roleLabel, roleNames } from "@/lib/permissions";
import { getInitials } from "@/lib/user-display";
import type { AuthUser } from "@/types/auth.type";

export default function ProfileSummary({ name, email, user }: { name: string; email: string; user: AuthUser | null }) {
  const isStudent = mainArea(user) === "student";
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
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {roleNames(user).map((role) => (
          <span key={role} className="ui-badge bg-primary-light text-primary-hover">{roleLabel(role)}</span>
        ))}
        <span className="ui-badge bg-emerald-50 text-emerald-800">Hoạt động</span>
      </div>
      <Link href={isStudent ? "/dashboard/student/my-courses" : homeHref(user)} className="ui-btn ui-btn-outline mt-5 w-full">
        {isStudent ? "Xem lớp học" : "Về trang tổng quan"}
      </Link>
    </aside>
  );
}
