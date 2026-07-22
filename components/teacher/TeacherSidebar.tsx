"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  BookOpen,
  Users,
  BarChart3,
  GraduationCap,
  Calendar,
  FileText,
  Library,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  {
    group: "Teaching",
    items: [
      { title: "Classes", url: "/teacher/classes", icon: Users },
      { title: "Courses", url: "/teacher/courses", icon: BookOpen },
      { title: "Sessions", url: "/teacher/sessions", icon: Calendar },
    ],
  },
  {
    group: "Assessment",
    items: [
      {
        title: "Assignments",
        url: "/teacher/assignments",
        icon: GraduationCap,
      },
    ],
  },
  {
    group: "Exam Management",
    items: [
      {
        title: "Exam Assignments",
        url: "/teacher/exam-management/assignments",
        icon: FileText,
      },
      {
        title: "Exam Books",
        url: "/teacher/exam-management/books",
        icon: Library,
      },
      {
        title: "Statistics",
        url: "/teacher/exam-management/statistics",
        icon: TrendingUp,
      },
    ],
  },
  {
    group: "Analytics",
    items: [
      { title: "Statistics", url: "/teacher/statistics", icon: BarChart3 },
    ],
  },
];

export default function TeacherSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar className="border-r-0 bg-white shadow-sm w-72">
      <SidebarContent className="px-4 py-6">
        {/* User Profile Section */}
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="relative">
            <div className="w-12 h-12 bg-[#2B59FF] rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-sm">
              TO
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-400 rounded-full border-2 border-white"></div>
          </div>
          <div>
            <h3 className="font-bold text-gray-900 leading-tight">Teacher One</h3>
            <p className="text-xs text-gray-500">teacher1@mail.com</p>
            <div className="mt-1.5 inline-flex items-center bg-blue-50 text-[#2B59FF] text-xs font-semibold px-2 py-0.5 rounded-full">
              <div className="w-1.5 h-1.5 bg-[#2B59FF] rounded-full mr-1.5"></div>
              Giảng viên
            </div>
          </div>
        </div>

        {menuItems.map((group) => (
          <SidebarGroup key={group.group} className="mb-2">
            <SidebarGroupLabel className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-2">
              {group.group === "Teaching" ? "ĐIỀU HƯỚNG" : group.group}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                {group.items.map((item) => {
                  const isActive = pathname.startsWith(item.url);
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        asChild
                        className={`w-full justify-start h-12 px-4 rounded-2xl transition-all ${
                          isActive 
                            ? "bg-[#2B59FF] text-white hover:bg-[#2B59FF]/90 hover:text-white shadow-sm shadow-blue-500/20" 
                            : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                        }`}
                      >
                        <Link href={item.url} className="flex items-center w-full">
                          <item.icon className={`h-5 w-5 mr-3 ${isActive ? "text-white" : "text-gray-400"}`} />
                          <span className="font-semibold text-[15px] flex-1">{item.title}</span>
                          {isActive && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white ml-auto"></div>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}
