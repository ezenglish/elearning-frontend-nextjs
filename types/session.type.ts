export type SessionStatus = "scheduled" | "completed" | "cancelled" | "in_progress";

export interface CreateCourseSessionRequest {
  courseId: string;
  title: string;
  description: string;
  order_index: number;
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

export interface ScheduleSession {
  session_id: string;
  session_date: string;
  start_time: string;
  end_time: string | null;
  room: string | null;
  meeting_url: string | null;
  status: string;
  session_type: string;
  class_info: {
    class_id: string;
    class_name: string;
    class_code: string;
    course_title: string;
  };
  lesson_plan: {
    title: string;
    description?: string;
  } | null;
  attendances?: {
    attendance_id: string;
    attended: boolean;
    check_in_time: string | null;
    student: {
      user_id: string;
      full_name: string;
      email: string;
      avatar_url: string | null;
    } | null;
  }[];
}
