import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Home,
  Layers,
  Library,
  Megaphone,
  RotateCcw,
  UserRound,
  Users,
} from "lucide-react";
import type { SidebarItem } from "@/components/dashboard/Sidebar";

const icon = "h-5 w-5";

// ── Teacher ─────────────────────────────────────────────
export const TEACHER_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: "Tổng quan",
    href: "/dashboard/teacher",
    icon: <Home className={icon} />,
    group: "Chức năng",
    exact: true,
  },
  {
    label: "Lịch giảng dạy",
    href: "/dashboard/teacher/schedule",
    icon: <CalendarDays className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Lớp học",
    href: "/dashboard/teacher/classes",
    icon: <Users className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Học viên",
    href: "/dashboard/teacher/students",
    icon: <UserRound className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Nội dung khóa học",
    href: "/dashboard/teacher/courses",
    icon: <Library className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Flashcards",
    href: "/dashboard/teacher/study-sets",
    icon: <Layers className={icon} />,
    group: "Chức năng",
  },
  {
    label: "Ngân hàng đề thi",
    href: "/dashboard/teacher/exam-management/assignments",
    icon: <ClipboardList className={icon} />,
    group: "Quản lý đề thi",
  },
  {
    label: "Bộ đề thi",
    href: "/dashboard/teacher/exam-management/books",
    icon: <BookOpen className={icon} />,
    group: "Quản lý đề thi",
  },
  {
    label: "Thống kê đề thi",
    href: "/dashboard/teacher/exam-management/statistics",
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
    label: "Người dùng",
    href: "/dashboard/admin#nguoi-dung",
    icon: <Users className={icon} />,
    group: "Quản trị",
  },
  {
    label: "Thống kê",
    href: "/dashboard/admin#thong-ke",
    icon: <BarChart3 className={icon} />,
    group: "Quản trị",
  },
  {
    label: "Gửi thông báo",
    href: "/dashboard/admin/notifications",
    icon: <Megaphone className={icon} />,
    group: "Quản trị",
  },
];

export const SCHEDULE_ROUTES = {
  teacherOverview: "/dashboard/teacher/schedule",
  teacherClass: (classId: string) => `/dashboard/teacher/schedule/${classId}`,
  studentSchedule: "/dashboard/student/schedule",
} as const;