"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardLayout from "@/components/dashboard/Layout";
import { STUDENT_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { studentService } from "@/src/services/student.service";

const LEVEL_LABELS: Record<string, string> = {
  beginner: "Cơ bản",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
};

const LEVEL_COLORS: Record<string, string> = {
  beginner: "bg-emerald-50 text-emerald-700 border-emerald-200",
  intermediate: "bg-amber-50 text-amber-700 border-amber-200",
  advanced: "bg-rose-50 text-rose-700 border-rose-200",
};

function CourseCard({ course }: { course: any }) {
  const levelLabel = LEVEL_LABELS[course.level] ?? course.level ?? "Cơ bản";
  const levelColor =
    LEVEL_COLORS[course.level] ?? "bg-slate-50 text-slate-600 border-slate-200";

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_40px_-18px_rgba(15,23,42,0.25)] overflow-hidden">
      {/* Thumbnail */}
      <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100">
        {course.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.thumbnailUrl}
            alt={course.courseName}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <svg
              className="h-16 w-16 text-blue-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
          </div>
        )}

        {/* Level badge */}
        <span
          className={`absolute left-3 top-3 rounded-lg border px-2.5 py-1 text-xs font-semibold ${levelColor}`}
        >
          {levelLabel}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-sm font-bold text-slate-900 leading-snug">
          {course.className} - {course.courseName}
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Giáo viên: <span className="font-medium text-slate-700">{course.teacherName}</span>
        </p>

        {course.shortDescription && (
          <p className="mt-2 line-clamp-2 text-xs text-slate-500 leading-relaxed">
            {course.shortDescription}
          </p>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between">
          <span className="text-sm font-bold text-emerald-600">
            {course.status === "ACTIVE" ? "Đang học" : "Đã hoàn thành"}
          </span>

          <Link
            href={`/dashboard/student/my-courses/${course.classId}`}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-blue-500/25 transition hover:bg-blue-700 active:scale-95"
          >
            Tiếp tục học
          </Link>
        </div>
      </div>
    </article>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="h-44 bg-slate-100" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-slate-100 rounded-lg w-3/4" />
        <div className="h-3 bg-slate-100 rounded-lg w-full" />
        <div className="h-3 bg-slate-100 rounded-lg w-2/3" />
        <div className="h-8 bg-slate-100 rounded-xl w-1/3 mt-4" />
      </div>
    </div>
  );
}

export default function MyCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await studentService.getMyClasses();
        if (!cancelled) setCourses(data);
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách lớp học.";
          setError(msg);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <DashboardLayout
      requiredRole="student"
      roleLabel="Học viên"
      title="Lớp học của tôi"
      subtitle="Danh sách các lớp học bạn đã, đang và sắp tham gia."
      sidebarItems={STUDENT_SIDEBAR_ITEMS}
    >
      {/* Loading */}
      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
          <svg
            className="mb-3 h-10 w-10 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
          <p className="text-sm font-semibold text-red-700">{error}</p>
          <button
            type="button"
            className="mt-4 rounded-xl bg-red-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            onClick={() => window.location.reload()}
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && courses.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-16 text-center">
          <svg
            className="mb-4 h-14 w-14 text-slate-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
            />
          </svg>
          <p className="text-base font-bold text-slate-700">
            Bạn chưa tham gia lớp học nào
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Khám phá các khóa học và đăng ký để bắt đầu hành trình học tập của bạn.
          </p>
          <a
            href="/"
            className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-700"
          >
            Khám phá ngay
          </a>
        </div>
      )}

      {/* Course grid */}
      {!loading && !error && courses.length > 0 && (
        <>
          <p className="mb-4 text-sm text-slate-500">
            {courses.length} lớp học đang tham gia
          </p>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3 animate-fade-in">
            {courses.map((course) => (
              <CourseCard key={course.classId} course={course} />
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
