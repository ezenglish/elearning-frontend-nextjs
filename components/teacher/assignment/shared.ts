import type { SessionAssignment } from "@/types/assignment.type";

export const assignmentsPath = (courseId: string, sessionId: string) =>
  `/dashboard/teacher/courses/${courseId}/sessions/${sessionId}/assignments`;

const ASSIGNMENT_TYPE_LABELS: Record<string, string> = {
  toeic_listening: "TOEIC Listening",
  toeic_reading: "TOEIC Reading",
  toeic_full: "TOEIC Full Test",
  quiz: "Quiz tổng hợp",
};

export const getAssignmentTypeLabel = (type?: string) =>
  type ? ASSIGNMENT_TYPE_LABELS[type] ?? type : "Chưa chọn loại";

export const isPublished = (assignment: SessionAssignment) =>
  assignment.is_published || assignment.status === "published";
