import api from "@/src/lib/axios";
import type { AssignmentStatus, SessionAssignment } from "@/src/types/assignment.type";

function normalizeStatus(value: unknown): AssignmentStatus {
  const status = typeof value === "string" ? value.toLowerCase() : "";
  if (
    status === "draft" ||
    status === "published" ||
    status === "closed" ||
    status === "archived"
  ) {
    return status;
  }
  return "draft";
}

function normalizeAssignment(raw: Record<string, unknown>): SessionAssignment {
  return {
    id: String(raw.id ?? raw.assignment_id ?? raw.assignmentId ?? ""),
    session_id: String(raw.session_id ?? raw.sessionId ?? ""),
    title: String(raw.title ?? raw.name ?? "Bài tập"),
    description: String(raw.description ?? raw.content ?? ""),
    deadline: raw.deadline ? String(raw.deadline) : undefined,
    status: normalizeStatus(raw.status),
    time_limit:
      raw.time_limit != null
        ? Number(raw.time_limit)
        : raw.timeLimit != null
          ? Number(raw.timeLimit)
          : undefined,
    question_count:
      raw.question_count != null
        ? Number(raw.question_count)
        : raw.questionCount != null
          ? Number(raw.questionCount)
          : undefined,
    created_at: raw.created_at ? String(raw.created_at) : undefined,
    updated_at: raw.updated_at ? String(raw.updated_at) : undefined,
  };
}

function normalizeAssignmentList(data: unknown): SessionAssignment[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as { data?: unknown; items?: unknown }).data ??
        (data as { data?: unknown; items?: unknown }).items)
      : [];

  if (!Array.isArray(items)) return [];

  return items.map((item) => normalizeAssignment(item as Record<string, unknown>));
}

export const assignmentService = {
  listBySession: async (sessionId: string): Promise<SessionAssignment[]> => {
    const res = await api.get(`/sessions/${sessionId}/assignments`);
    return normalizeAssignmentList(res.data);
  },
};
