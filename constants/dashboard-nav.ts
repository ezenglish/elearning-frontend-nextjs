import type { SidebarItem } from "@/components/dashboard/Sidebar";

export const TEACHER_SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Tổng quan", href: "/dashboard/teacher" },
  { label: "Lịch giảng dạy", href: "/dashboard/teacher/schedule" },
  { label: "Lớp học", href: "/dashboard/teacher#lop-hoc" },
  { label: "Học viên", href: "/dashboard/teacher#hoc-vien" },
  { label: "Bài tập", href: "/dashboard/teacher#bai-tap" },
  { label: "Nội dung khóa học", href: "/dashboard/teacher#noi-dung" },
];

export const STUDENT_SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Tổng quan", href: "/dashboard/student" },
  { label: "Lịch học", href: "/dashboard/student/schedule" },
  { label: "Khóa học của tôi", href: "/dashboard/student/my-courses" },
  { label: "Tiến độ", href: "/dashboard/student#tien-do" },
  { label: "Chứng chỉ", href: "/dashboard/student#chung-chi" },
  { label: "Hồ sơ", href: "/dashboard/student#ho-so" },
];

export const SCHEDULE_ROUTES = {
  teacherOverview: "/dashboard/teacher/schedule",
  teacherClass: (classId: string) => `/dashboard/teacher/schedule/${classId}`,
  studentSchedule: "/dashboard/student/schedule",
} as const;
