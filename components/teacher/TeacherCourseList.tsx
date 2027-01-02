"use client";

import ErrorState from "@/components/dashboard/ErrorState";
import Link from "next/link";
import { useEffect, useState } from "react";
import { courseService } from "@/services/course.service";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Course } from "@/types/course.type";
import type { Tone } from "@/constants/tones";

function formatUpdatedAt(value?: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa có thông tin cập nhật";
  return `Cập nhật ${date.toLocaleDateString("vi-VN")}`;
}

const LEVEL_TONES: Record<Course["level"], Tone> = {
  beginner: "green",
  intermediate: "blue",
  advanced: "violet",
};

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
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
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
      <div className="soft-card px-6 py-12 text-center">
        <p className="font-bold text-slate-900">Chưa có khóa học nào</p>
        <p className="mt-1 text-slate-600">Tạo khóa học đầu tiên để thêm buổi học và tài liệu.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
      {courses.map((course) => (
        <div
          key={course.id}
          className="soft-card flex flex-col items-start p-6"
        >
          <div className="flex w-full items-start justify-between gap-3">
            <h3 className="min-w-0 break-words text-lg font-bold text-slate-900">{course.title}</h3>
            <span data-tone={LEVEL_TONES[course.level]} className="ui-badge shrink-0 bg-tone-soft text-tone">{formatLevel(course.level)}</span>
          </div>
          {course.short_description ? (
            <p className="mt-1 line-clamp-2 text-slate-600">{course.short_description}</p>
          ) : null}
          <p className="mb-5 mt-1 text-sm text-slate-600">{formatUpdatedAt(course.updated_at ?? course.created_at)}</p>

          <Link
            href={`/dashboard/teacher/courses/${course.id}`}
            className="ui-btn ui-btn-outline ui-btn-sm mt-auto"
          >
            Quản lý
          </Link>
        </div>
      ))}
    </div>
  );
}
