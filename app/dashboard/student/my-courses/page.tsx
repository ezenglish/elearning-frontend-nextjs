"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import DashboardLayout from "@/components/dashboard/Layout";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage } from "@/lib/api-error";
import { studentService } from "@/services/student.service";

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Cơ bản",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
};

function CourseCard({ course }: { course: any }) {
  const levelLabel = LEVEL_LABELS[course.level] ?? course.level ?? "Cơ bản";
  const isActive = course.status === "ACTIVE";
  const total: number = course.totalSessions ?? 0;
  const completed: number = course.completedSessions ?? 0;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <article className="soft-card flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 className="min-w-0 break-words text-lg font-bold leading-snug text-slate-900">{course.className}</h2>
        <StatusBadge status={isActive ? "active" : "completed"} />
      </div>
      <p className="mt-2 text-sm text-slate-600">
        {course.courseName}, {levelLabel.toLowerCase()}, giảng viên {course.teacherName ?? "chưa xếp"}.
        {total > 0 ? ` Đã học ${completed}/${total} buổi` : ""}
      </p>
      {total > 0 ? (
        <div className="mt-4 flex items-center gap-3">
          <Progress
            value={percent}
            aria-label={`Tiến độ lớp ${course.className}`}
            indicatorClassName={percent === 100 ? "bg-emerald-700" : ""}
          />
          <span className="text-sm font-semibold tabular-nums text-slate-900">{percent}%</span>
        </div>
      ) : null}
      <div className="mt-auto pt-5">
        <Link
          href={`/dashboard/student/my-courses/${course.classId}`}
          className={`ui-btn w-full sm:w-auto ${isActive ? "ui-btn-primary" : "ui-btn-outline"}`}
        >
          {isActive ? "Tiếp tục học" : "Xem lại lớp"}
        </Link>
      </div>
    </article>
  );
}

export default function MyCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await studentService.getMyClasses();
      setCourses(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Không thể tải danh sách lớp học."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Lớp học của tôi"
      subtitle="Các lớp bạn đã, đang và sắp tham gia."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      {loading ? (
        <div role="status" className="grid gap-5 md:grid-cols-2">
          <span className="sr-only">Đang tải danh sách lớp...</span>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-60 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : courses.length === 0 ? (
        <div className="soft-card flex flex-col items-center px-6 py-14 text-center">
          <BookOpen className="h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">Bạn chưa tham gia lớp học nào</h2>
          <p className="mt-2 max-w-md text-slate-600">
            Khám phá các khóa học và đăng ký để bắt đầu hành trình học tập của bạn.
          </p>
          <Link href="/#khoa-hoc" className="ui-btn ui-btn-primary mt-6">
            Xem khóa học
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {courses.map((course) => (
            <CourseCard key={course.classId} course={course} />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
