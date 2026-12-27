"use client";

import ErrorState from "@/components/dashboard/ErrorState";
import Link from "next/link";
import { useEffect, useState } from "react";
import { courseService } from "@/services/course.service";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Course } from "@/types/course.type";

function formatUpdatedAt(value?: string): string {
  if (!value) return "Chưa có thông tin cập nhật";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa có thông tin cập nhật";
  return `Cập nhật: ${date.toLocaleDateString("vi-VN")}`;
}

function formatLevel(level: Course["level"]): string {
  const labels: Record<Course["level"], string> = {
    beginner: "Cơ bản",
    intermediate: "Trung cấp",
    advanced: "Nâng cao",
  };
  return labels[level] ?? level;
}

export default function TeacherCourseList() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      setError("");

      try {
        const data = await courseService.list();
        if (!cancelled) setCourses(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            getApiErrorMessage(
              err,
              "Không thể tải danh sách khóa học. Vui lòng thử lại."
            )
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadCourses();
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  if (isLoading) {
    return (
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="h-4 w-2/3 rounded bg-slate-200" />
            <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />
            <div className="mt-4 h-9 w-24 rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState message={error} onRetry={() => setRetryKey((key) => key + 1)} />
    );
  }

  if (courses.length === 0) {
    return (
      <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
        Chưa có khóa học nào. Hãy tạo khóa học đầu tiên.
      </p>
    );
  }

  return (
    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => (
        <div
          key={course.id}
          className="flex flex-col items-start rounded-2xl border border-border bg-white p-5"
        >
          <p className="font-semibold text-slate-900">{course.title}</p>
          <p className="mt-1 text-sm text-slate-600">
            {course.short_description || formatLevel(course.level)}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {formatUpdatedAt(course.updated_at ?? course.created_at)}
          </p>

          <Link
            href={`/dashboard/teacher/courses/${course.id}`}
            className="ui-btn ui-btn-outline mt-3"
          >
            Quản lý
          </Link>
        </div>
      ))}
    </div>
  );
}
