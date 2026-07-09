"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { courseService } from "@/src/services/course.service";
import type { Course } from "@/src/types/course.type";

function formatUpdatedAt(value?: string): string {
  if (!value) return "Chưa có thông tin cập nhật";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Chưa có thông tin cập nhật";
  return `Cập nhật: ${date.toLocaleDateString("vi-VN")}`;
}

function formatLevel(level: Course["level"]): string {
  const labels: Record<Course["level"], string> = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  };
  return labels[level] ?? level;
}

export default function TeacherCourseList() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      setError("");

      try {
        const data = await courseService.list();
        if (!cancelled) setCourses(data);
      } catch {
        if (!cancelled) {
          setError("Không thể tải danh sách khóa học. Vui lòng thử lại sau.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadCourses();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
      <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error}
      </p>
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
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {courses?.map((course) => (
        console.log(course),
        <div
          key={course.id}
          className="rounded-2xl border border-slate-200 bg-white p-5"
        >
          <p className="text-sm font-semibold text-slate-900">{course.title}</p>
          <p className="mt-1 text-xs text-slate-500">
            {course.short_description || formatLevel(course.level)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {formatUpdatedAt(course.updated_at ?? course.created_at)}
          </p>
          
          <Link
            
            href={`/dashboard/teacher/courses/${course.id}`}
            className="mt-3 inline-block rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-700"
          >
            Quản lý
          </Link>
        </div>
      ))}
    </div>
  );
}
