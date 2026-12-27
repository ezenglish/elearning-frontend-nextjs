"use client";

import { useEffect, useState } from "react";
import { applySessionOrder } from "@/components/teacher/session-display";
import { courseService } from "@/services/course.service";
import { sessionService } from "@/services/session.service";
import type { CourseSession } from "@/types/session.type";

/**
 * The lesson and course names shown around the homework pages. They are only
 * context, so a failure leaves them empty instead of blocking the page.
 */
export function useSession(courseId: string, sessionId: string) {
  const [session, setSession] = useState<CourseSession | null>(null);
  const [courseTitle, setCourseTitle] = useState("");

  useEffect(() => {
    let cancelled = false;
    sessionService
      .listByCourse(courseId)
      .then((list) => {
        if (!cancelled) setSession(applySessionOrder(list).find((item) => item.id === sessionId) ?? null);
      })
      .catch(() => {});
    courseService
      .getById(courseId)
      .then((course) => !cancelled && setCourseTitle(course.title.trim()))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [courseId, sessionId]);

  return {
    /** "buổi 8", or "buổi học" until the lesson is known. */
    name: session ? `buổi ${session.session_number}` : "buổi học",
    subtitle: [courseTitle, session?.title.trim()].filter(Boolean).join(", "),
    courseTitle,
  };
}
