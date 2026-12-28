import {
  BarChart3,
  BookOpen,
  Bug,
  CalendarDays,
  ClipboardList,
  Home,
  Layers,
  Library,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import type { SidebarItem } from "@/components/dashboard/Sidebar";
import { can, mainArea, roleNames, type Area } from "@/lib/permissions";
import type { AuthUser } from "@/types/auth.type";

const icon = "h-5 w-5";

// ── Teacher ─────────────────────────────────────────────
export const TEACHER_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: "Tổng quan",
    href: "/dashboard/teacher",
    permission: "classes.manage",
    icon: <Home className={icon} />,
    group: "Chức năng",
    exact: true,
  },
  {
    label: "Lịch giảng dạy",
    href: "/dashboard/teacher/schedule",
    permission: "classes.manage",
    icon: <CalendarDays className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Lớp học",
    href: "/dashboard/teacher/classes",
    permission: "classes.manage",
    icon: <Users className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Học viên",
    href: "/dashboard/teacher/students",
    permission: "classes.manage",
    icon: <UserRound className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Nội dung khóa học",
    href: "/dashboard/teacher/courses",
    permission: "courses.manage",
    icon: <Library className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Flashcards",
    href: "/dashboard/teacher/study-sets",
    permission: "flashcards.manage",
    icon: <Layers className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Ngân hàng đề thi",
    href: "/dashboard/teacher/exam-management/assignments",
    permission: "exams.manage",
    icon: <ClipboardList className={icon} />,
    group: "Quản lý đề thi",
  },
  {
    label: "Bộ đề thi",
    href: "/dashboard/teacher/exam-management/books",
    permission: "exams.manage",
    icon: <BookOpen className={icon} />,
    group: "Quản lý đề thi",
  },
  {
    label: "Thống kê đề thi",
    href: "/dashboard/teacher/exam-management/statistics",
    permission: "exams.manage",
    icon: <BarChart3 className={icon} />,
    group: "Quản lý đề thi",
  },
];

// ── Student ─────────────────────────────────────────────
export const STUDENT_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: "Tổng quan",
    href: "/dashboard/student",
    icon: <Home className={icon} />,
    group: "Học tập",
    exact: true,
  },
  {
    label: "Lịch học",
    href: "/dashboard/student/schedule",
    icon: <CalendarDays className={icon} />,
    group: "Học tập",
  },
  {
    label: "Lớp học của tôi",
    href: "/dashboard/student/my-courses",
    icon: <BookOpen className={icon} />,
    group: "Học tập",
  },
  {
    label: "Flashcards",
    href: "/dashboard/student/flashcards",
    icon: <Layers className={icon} />,
    group: "Học tập",
  },
  {
    label: "Luyện đề",
    href: "/dashboard/student/practice-tests",
    icon: <ClipboardList className={icon} />,
    group: "Học tập",
  },
  {
    label: "Ôn tập",
    href: "/dashboard/student/review",
    icon: <RotateCcw className={icon} />,
    group: "Học tập",
  },
];

// ── Admin ─────────────────────────────────────────────
export const ADMIN_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: "Tổng quan",
    href: "/dashboard/admin",
    icon: <Home className={icon} />,
    group: "Quản trị",
    exact: true,
  },
  {
    label: "Tài khoản",
    href: "/dashboard/admin/users",
    permission: "users.manage",
    icon: <Users className={icon} />,
    group: "Quản trị",
  },
  {
    label: "Vai trò và quyền",
    href: "/dashboard/admin/roles",
    permission: "admin",
    icon: <ShieldCheck className={icon} />,
    group: "Quản trị",
  },
  {
    label: "Báo lỗi",
    href: "/dashboard/admin/bug-reports",
    permission: "reports.manage",
    icon: <Bug className={icon} />,
    group: "Quản trị",
  },
  {
    label: "Gửi thông báo",
    href: "/dashboard/admin/notifications",
    permission: "notifications.send",
    icon: <Megaphone className={icon} />,
    group: "Quản trị",
  },
];

export const SIDEBAR_ITEMS: Record<Area, SidebarItem[]> = {
  student: STUDENT_SIDEBAR_ITEMS,
  teacher: TEACHER_SIDEBAR_ITEMS,
  admin: ADMIN_SIDEBAR_ITEMS,
};

export const canSee = (user: AuthUser | null, { permission }: SidebarItem) =>
  !permission ||
  (permission === "admin" ? roleNames(user).includes("admin") : can(user, permission));

/** First page the user may open in their dashboard; "/" for an account without one. */
export function homeHref(user: AuthUser | null, area = mainArea(user)): string {
  const items = area ? SIDEBAR_ITEMS[area] : [];
  return items.find((item) => canSee(user, item))?.href ?? "/";
}

export const SCHEDULE_ROUTES = {
  teacherOverview: "/dashboard/teacher/schedule",
  teacherClass: (classId: string) => `/dashboard/teacher/schedule/${classId}`,
  studentSchedule: "/dashboard/student/schedule",
} as const;