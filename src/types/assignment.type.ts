export type AssignmentStatus = "draft" | "published" | "closed" | "archived";

export interface SessionAssignment {
  id: string;
  session_id: string;
  title: string;
  description: string;
  deadline?: string;
  status: AssignmentStatus;
  time_limit?: number;
  question_count?: number;
  created_at?: string;
  updated_at?: string;
}
