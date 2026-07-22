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
    <Sidebar>
      <SidebarContent>
        <div className="p-4 font-bold text-lg border-b">Teacher Portal</div>
        {menuItems.map((group) => (
          <SidebarGroup key={group.group}>
            <SidebarGroupLabel>{group.group}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname.startsWith(item.url)}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  );
}