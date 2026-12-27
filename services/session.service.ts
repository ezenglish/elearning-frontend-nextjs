import api from "@/lib/axios";
import type {
  CourseSession,
  CreateCourseSessionRequest,
  ReorderSessionItem,
  UpdateCourseSessionRequest,
} from "@/types/session.type";

function normalizeStatus(value: unknown): CourseSession["status"] {
  const status = typeof value === "string" ? value.toLowerCase() : "";
  if (
    status === "scheduled" ||
    status === "completed" ||
    status === "cancelled" ||
    status === "in_progress"
  ) {
    return status;
  }
  return "scheduled";
}

function normalizeSession(raw: Record<string, unknown>, index: number): CourseSession {
  const sessionNumber = Number(
    raw.session_number ?? raw.order ?? raw.order_index ?? raw.stt ?? index + 1
  );

  return {
    id: String(raw.id ?? raw.session_id ?? raw.lesson_plan_id ?? ""),
    course_id: String(raw.course_id ?? raw.courseId ?? ""),
    session_number: sessionNumber,

    title: String(
      raw.title ??
      raw.name ??
      raw.session ??
      `Buổi ${sessionNumber}`
    ),

    scheduled_date: String(
      raw.scheduled_date ??
      raw.session_date ??
      raw.sessionDate ??
      raw.date ??
      raw.scheduled_at ??
      ""
    ),

    start_time: String(raw.start_time ?? raw.startTime ?? ""),
    end_time: String(raw.end_time ?? raw.endTime ?? ""),

    content: String(
      raw.content ??
      raw.description ??
      raw.topic ??
      ""
    ),

    status: normalizeStatus(raw.status),

    meeting_url: String(
      raw.meeting_url ??
      raw.meetingUrl ??
      raw.meeting_link ??
      raw.meetingLink ??
      ""
    ),

    homework_count: Number(
      raw.homework_count ??
      raw.homeworkCount ??
      (raw._count as { assignments?: number } | undefined)?.assignments ??
      0
    ),

    materials_count: Number(
      raw.materials_count ??
      raw.material_count ??
      raw.materialsCount ??
      (raw._count as { lesson_plan_materials?: number } | undefined)?.lesson_plan_materials ??
      0
    ),

    created_at: raw.created_at ? String(raw.created_at) : undefined,
    updated_at: raw.updated_at ? String(raw.updated_at) : undefined,
  };
}

function normalizeSessionList(data: unknown): CourseSession[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as { data?: unknown; items?: unknown }).data ??
        (data as { data?: unknown; items?: unknown }).items)
      : [];

  if (!Array.isArray(items)) return [];

  return items.map((item, index) =>
    normalizeSession(item as Record<string, unknown>, index)
  );
}

export const sessionService = {
  listByCourse: async (courseId: string): Promise<CourseSession[]> => {
    const res = await api.get(`/courses/${courseId}/sessions`);
    return normalizeSessionList(res.data);
  },

  create: async (payload: CreateCourseSessionRequest): Promise<CourseSession> => {
    const res = await api.post("/course-sessions", payload);
    const data = res.data;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return normalizeSession(data as Record<string, unknown>, 0);
    }
    return data as CourseSession;
  },

  update: async (
    sessionId: string,
    payload: UpdateCourseSessionRequest
  ): Promise<CourseSession> => {
    const res = await api.patch(`/course-sessions/${sessionId}`, payload);
    const data = (res.data as { data?: unknown })?.data ?? res.data;
    return normalizeSession(data as Record<string, unknown>, 0);
  },

  delete: async (sessionId: string): Promise<void> => {
    await api.delete(`/course-sessions/${sessionId}`);
  },

  reorder: async (courseId: string, sessions: ReorderSessionItem[]): Promise<void> => {
    await api.patch(`/course-sessions/${courseId}/sessions/reorder`, { sessions });
  },
};
