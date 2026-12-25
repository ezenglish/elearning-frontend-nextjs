"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import { getApiErrorMessage } from "@/lib/api-error";
import CalendarToolbar from "@/components/schedule/CalendarToolbar";
import CourseLegend from "@/components/schedule/CourseLegend";
import TeacherCalendar from "@/components/schedule/TeacherCalendar";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { formatMonthYear } from "@/mock/schedule";
import { studentService, type StudentScheduleItem } from "@/services/student.service";
import type { CalendarOverviewEvent, ClassColor } from "@/mock/schedule";

const COLORS: ClassColor[] = [
  "blue",
  "violet",
  "emerald",
  "amber",
  "rose"
];

export default function StudentScheduleOverviewPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");

  const [scheduleData, setScheduleData] = useState<StudentScheduleItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const fetchSchedule = async () => {
      try {
        setIsLoading(true);
        setLoadError("");
        const year = currentDate.getFullYear();
        const month = String(currentDate.getMonth() + 1).padStart(2, "0");
        const from = `${year}-${month}-01`;
        const lastDay = new Date(year, currentDate.getMonth() + 1, 0).getDate();
        const to = `${year}-${month}-${String(lastDay).padStart(2, "0")}`;
        
        const data = await studentService.getSchedule(from, to);
        if (isMounted) {
          setScheduleData(data);
        }
      } catch (error) {
        console.error("Failed to fetch student schedule:", error);
        if (isMounted) {
          setLoadError(
            getApiErrorMessage(error, "Không thể tải lịch học. Vui lòng thử lại.")
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    fetchSchedule();
    return () => {
      isMounted = false;
    };
  }, [currentDate.getFullYear(), currentDate.getMonth(), retryKey]);

  // Assign a color to each class
  const classColors = useMemo(() => {
    const map = new Map<string, ClassColor>();
    let colorIndex = 0;
    scheduleData.forEach((s) => {
      const key = `${s.className} — ${s.courseName}`;
      if (!map.has(key)) {
        map.set(key, COLORS[colorIndex % COLORS.length]);
        colorIndex++;
      }
    });
    return map;
  }, [scheduleData]);

  const courses = useMemo(
    () => [...new Set(scheduleData.map((c) => c.courseName))],
    [scheduleData]
  );

  const legendItems = useMemo(
    () =>
      Array.from(classColors.entries()).map(([course, color]) => ({
        course,
        color,
      })),
    [classColors]
  );

  const filteredEvents = useMemo(() => {
    return scheduleData
      .filter((event) => {
        const matchesSearch =
          search === "" ||
          event.className?.toLowerCase().includes(search.toLowerCase()) ||
          event.courseName?.toLowerCase().includes(search.toLowerCase()) ||
          event.teacherName?.toLowerCase().includes(search.toLowerCase());
        const matchesCourse =
          courseFilter === "all" || event.courseName === courseFilter;
        return matchesSearch && matchesCourse;
      })
      .map((event) => ({
        id: event.sessionId,
        classId: event.sessionId, // we can use sessionId to navigate
        date: event.date,
        startTime: event.startTime,
        endTime: event.endTime,
        course: event.courseName,
        className: event.className,
        lessonNumber: event.lessonTitle,
        studentCount: 0,
        teacher: event.teacherName,
        room: event.room || undefined,
        meetingUrl: event.meetingUrl || undefined,
        status: (event.status?.toLowerCase() as any) || "scheduled",
        color: classColors.get(`${event.className} — ${event.courseName}`) || COLORS[0],
        attended: event.attended,
      })) as CalendarOverviewEvent[];
  }, [scheduleData, search, courseFilter, classColors]);

  const goToMonth = (year: number, month: number) => {
    setCurrentDate(new Date(year, month, 1));
  };

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Lịch học"
      subtitle="Theo dõi lịch học, bài tập và tài liệu các lớp đã đăng ký."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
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

      {isLoading ? (
        <div className="flex h-64 items-center justify-center text-slate-500">
          Đang tải lịch học...
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      ) : (
        <TeacherCalendar
          year={currentDate.getFullYear()}
          month={currentDate.getMonth()}
          events={filteredEvents}
          onEventClick={(sessionId) =>
            router.push(`/dashboard/student/schedule/session/${sessionId}`)
          }
        />
      )}
    </DashboardLayout>
  );
}
