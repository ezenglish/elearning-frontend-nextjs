"use client";

import ErrorState from "@/components/dashboard/ErrorState";
import { useEffect, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/dashboard/Layout";
import CalendarToolbar from "@/components/schedule/CalendarToolbar";
import TeacherCalendar from "@/components/schedule/TeacherCalendar";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { formatMonthYear } from "@/mock/schedule";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api-error";
import { teacherService } from "@/services/teacher.service";
import { ScheduleSession } from "@/types/session.type";

export default function TeacherScheduleOverviewPage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [scheduleData, setScheduleData] = useState<ScheduleSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const fetchSchedule = useCallback(async () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const from = new Date(year, month, 1).toISOString();
    const to = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
    try {
      setIsLoading(true);
      setLoadError("");
      const data = await teacherService.getSchedule(from, to);
      setScheduleData(data);
    } catch (error) {
      console.error("Failed to fetch schedule", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải lịch giảng dạy. Vui lòng thử lại.")
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  const courses = useMemo(
    () => [...new Set(scheduleData.map((c) => c.class_info.course_title))],
    [scheduleData]
  );

  const filteredEvents = useMemo(() => {
    return scheduleData
      .map(s => {
        let startStr = s.start_time;
        if (startStr.startsWith('1970-01-01T')) {
          startStr = startStr.replace('1970-01-01T', '');
        }
        
        let endStr = s.end_time;
        if (endStr.startsWith('1970-01-01T')) {
          endStr = endStr.replace('1970-01-01T', '');
        }

        const startDt = new Date(`1970-01-01T${startStr.replace('Z', '')}`);
        const endDt = new Date(`1970-01-01T${endStr.replace('Z', '')}`);
        
        return {
          id: s.session_id,
          classId: s.class_info.class_id,
          date: s.session_date.split("T")[0],
          startTime: isNaN(startDt.getHours()) ? "00:00" : `${startDt.getHours().toString().padStart(2, '0')}:${startDt.getMinutes().toString().padStart(2, '0')}`,
          endTime: isNaN(endDt.getHours()) ? "00:00" : `${endDt.getHours().toString().padStart(2, '0')}:${endDt.getMinutes().toString().padStart(2, '0')}`,
          type: s.session_type === "NORMAL" ? "Chính thức" : "Bổ trợ",
          className: s.class_info.class_name,
          course: s.class_info.course_title,
          lessonNumber: s.lesson_plan?.title || 1, // display lesson title
          studentCount: s.attendances?.length || 0,
          meetingUrl: s.meeting_url || undefined,
          status: s.status || undefined,
        };
      })
      .filter((event) => {
        const matchesSearch =
          search === "" ||
          event.className.toLowerCase().includes(search.toLowerCase()) ||
          event.course.toLowerCase().includes(search.toLowerCase());
        const matchesCourse = courseFilter === "all" || event.course === courseFilter;
        return matchesSearch && matchesCourse;
      });
  }, [scheduleData, search, courseFilter]);

  const goToMonth = (year: number, month: number) => {
    setCurrentDate(new Date(year, month, 1));
  };

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giảng viên"
      title="Lịch giảng dạy"
      subtitle="Các buổi dạy trong tháng của bạn."
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      <CalendarToolbar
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
        courseFilter={courseFilter}
        onCourseFilterChange={setCourseFilter}
        courses={courses}
      />

      {isLoading ? (
        <div role="status">
          <span className="sr-only">Đang tải lịch giảng dạy...</span>
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={fetchSchedule} />
      ) : (
        <TeacherCalendar
          year={currentDate.getFullYear()}
          month={currentDate.getMonth()}
          events={filteredEvents}
          onEventClick={(classId) =>
            router.push(`/dashboard/teacher/classes/${classId}?tab=sessions`)
          }
        />
      )}
    </DashboardLayout>
  );
}
