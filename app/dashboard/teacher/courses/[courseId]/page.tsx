"use client";

import { use } from "react";
import CourseSessionsView from "@/components/teacher/CourseSessionsView";

export default function TeacherCourseSessionsPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  return <CourseSessionsView courseId={courseId} />;
}
