"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import CalendarToolbar from "@/components/schedule/CalendarToolbar";
import CourseLegend from "@/components/schedule/CourseLegend";
import TeacherCalendar from "@/components/schedule/TeacherCalendar";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import {
  TEACHER_CLASSES,
  formatMonthYear,
  getAllCalendarEvents,
} from "@/src/mock/schedule";

export default function TeacherScheduleOverviewPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 5, 1));
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");

  const courses = useMemo(
    () => [...new Set(TEACHER_CLASSES.map((c) => c.course))],
    []
  );

  const legendItems = useMemo(
    () =>
      TEACHER_CLASSES.map((c) => ({
        course: `${c.className} — ${c.course}`,
        color: c.color,
      })),
    []
  );

  const filteredEvents = useMemo(() => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();

    return getAllCalendarEvents().filter((event) => {
      const eventDate = new Date(event.date);
      const matchesMonth =
        eventDate.getMonth() === month && eventDate.getFullYear() === year;
      const matchesSearch =
        search === "" ||
        event.className.toLowerCase().includes(search.toLowerCase()) ||
        event.course.toLowerCase().includes(search.toLowerCase());
      const matchesCourse = courseFilter === "all" || event.course === courseFilter;
      return matchesMonth && matchesSearch && matchesCourse;
    });
  }, [currentDate, search, courseFilter]);

  const goToMonth = (year: number, month: number) => {
    setCurrentDate(new Date(year, month, 1));
  };

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Lịch giảng dạy"
      subtitle="Quản lý toàn bộ các buổi dạy trong tháng của bạn."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <CalendarToolbar
        showHeader={false}
        monthLabel={formatMonthYear(currentDate)}
        search={search}
        onSearchChange={setSearch}
        onToday={() => setCurrentDate(new Date())}
        onPrevMonth={() =>
          goToMonth(currentDate.getFullYear(), currentDate.getMonth() - 1)
        }
        onNextMonth={() =>
          goToMonth(currentDate.getFullYear(), currentDate.getMonth() + 1)
        }
        onMonthChange={(month) => goToMonth(currentDate.getFullYear(), month)}
        onYearChange={(year) => goToMonth(year, currentDate.getMonth())}
        currentMonth={currentDate.getMonth()}
        currentYear={currentDate.getFullYear()}
        courseFilter={courseFilter}
        onCourseFilterChange={setCourseFilter}
        courses={courses}
      />

      <div className="mb-4">
        <CourseLegend items={legendItems} />
      </div>

      <TeacherCalendar
        year={currentDate.getFullYear()}
        month={currentDate.getMonth()}
        events={filteredEvents}
        onEventClick={(classId) =>
          router.push(`/dashboard/teacher/schedule/${classId}`)
        }
      />
    </DashboardLayout>
  );
}
