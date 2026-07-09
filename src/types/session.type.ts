export type SessionStatus = "scheduled" | "completed" | "cancelled" | "in_progress";

export interface CreateCourseSessionRequest {
  courseId: string;
  title: string;
  description: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  meetingUrl: string;
}

export interface UpdateCourseSessionRequest {
  title?: string;
  description?: string;
  meetingUrl?: string;
}

export interface ReorderSessionItem {
  sessionId: string;
  orderIndex: number;
}

export interface CourseSession {
  id: string;
  course_id: string;
  session_number: number;
  title: string;
  scheduled_date: string;
  start_time: string;
  end_time: string;
  content: string;
  status: SessionStatus;
  meeting_url: string;
  homework_count: number;
  materials_count: number;
  created_at?: string;
  updated_at?: string;
}
