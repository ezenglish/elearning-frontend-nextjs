import type { SidebarItem } from "@/components/dashboard/Sidebar";

// ── Icons ──────────────────────────────────────────────
function HomeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function BookOpenIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function TrendingUpIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}

function AwardIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="6" />
      <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ClipboardIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function CardsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d="M7 3v18" />
    </svg>
  );
}

// ── Teacher ─────────────────────────────────────────────
export const TEACHER_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: "Tổng quan",
    href: "/dashboard/teacher",
    icon: <HomeIcon />,
    group: "Chức năng",
    exact: true,
  },
  {
    label: "Lịch giảng dạy",
    href: "/dashboard/teacher/schedule",
    icon: <CalendarIcon />,
    group: "Chức năng",
  },
  {
    label: "Lớp học",
    href: "/dashboard/teacher/classes",
    icon: <UsersIcon />,
    group: "Chức năng",
  },
  {
    label: "Học viên",
    href: "/dashboard/teacher/students",
    icon: <TrendingUpIcon />,
    group: "Chức năng",
  },
  {
    label: "Nội dung khóa học",
    href: "/dashboard/teacher/courses",
    icon: <LayersIcon />,
    group: "Chức năng",
  },
  {
    label: "Flashcards",
    href: "/dashboard/teacher/study-sets",
    icon: <CardsIcon />,
    group: "Chức năng",
  },
  {
    label: "Ngân hàng đề thi",
    href: "/dashboard/teacher/exam-management/assignments",
    icon: <ClipboardIcon />,
    group: "Quản lý đề thi",
  },
  {
    label: "Bộ đề thi",
    href: "/dashboard/teacher/exam-management/books",
    icon: <BookOpenIcon />,
    group: "Quản lý đề thi",
  },
  {
    label: "Thống kê đề thi",
    href: "/dashboard/teacher/exam-management/statistics",
    icon: <TrendingUpIcon />,
    group: "Quản lý đề thi",
  },
];

// ── Student ─────────────────────────────────────────────
export const STUDENT_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: "Tổng quan",
    href: "/dashboard/student",
    icon: <HomeIcon />,
    group: "Học tập",
    exact: true,
  },
  {
    label: "Lịch học",
    href: "/dashboard/student/schedule",
    icon: <CalendarIcon />,
    group: "Học tập",
  },
  {
    label: "Lớp học của tôi",
    href: "/dashboard/student/my-courses",
    icon: <BookOpenIcon />,
    group: "Học tập",
  },
  {
    label: "Flashcards",
    href: "/dashboard/student/flashcards",
    icon: <CardsIcon />,
    group: "Học tập",
  },
  {
    label: "Luyện đề",
    href: "/dashboard/student/practice-tests",
    icon: <ClipboardIcon />,
    group: "Học tập",
  },
];

// ── Admin ─────────────────────────────────────────────
export const ADMIN_SIDEBAR_ITEMS: SidebarItem[] = [
  {
    label: "Tổng quan",
    href: "/dashboard/admin",
    icon: <HomeIcon />,
    group: "Quản trị",
    exact: true,
  },
  {
    label: "Người dùng",
    href: "/dashboard/admin#nguoi-dung",
    icon: <UsersIcon />,
    group: "Quản trị",
  },
  {
    label: "Khóa học",
    href: "/dashboard/admin#khoa-hoc",
    icon: <LayersIcon />,
    group: "Quản trị",
  },
  {
    label: "Thống kê",
    href: "/dashboard/admin#thong-ke",
    icon: <TrendingUpIcon />,
    group: "Quản trị",
  },
  {
    label: "Doanh thu",
    href: "/dashboard/admin#doanh-thu",
    icon: <TrendingUpIcon />,
    group: "Quản trị",
  },
  {
    label: "Đơn hàng",
    href: "/dashboard/admin#don-hang",
    icon: <ClipboardIcon />,
    group: "Quản trị",
  },
  {
    label: "Cài đặt hệ thống",
    href: "/dashboard/admin#cai-dat",
    icon: <AwardIcon />,
    group: "Quản trị",
  },
];

export const SCHEDULE_ROUTES = {
  teacherOverview: "/dashboard/teacher/schedule",
  teacherClass: (classId: string) => `/dashboard/teacher/schedule/${classId}`,
  studentSchedule: "/dashboard/student/schedule",
} as const;