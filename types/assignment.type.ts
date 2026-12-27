export type AssignmentStatus = "draft" | "published" | "closed" | "archived";

export type AssignmentType =
  | "toeic_listening"
  | "toeic_reading"
  | "toeic_full"
  | "quiz"
  | string;

export interface SessionAssignment {
  id: string;
  session_id: string;
  title: string;
  description: string;
  assignment_type?: AssignmentType;
  deadline?: string;
  status: AssignmentStatus;
  is_published?: boolean;
  time_limit?: number;
  question_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateAssignmentRequest {
  title: string;
  description: string;
  assignmentType: AssignmentType;
}

export interface UpdateAssignmentRequest {
  title?: string;
  description?: string;
  assignmentType?: AssignmentType;
  isPublished?: boolean;
}

export interface AssignmentPart {
  id: string;
  assignment_id: string;
  title: string;
  description?: string;
  order_index: number;
}

export interface CreatePartRequest {
  /** TOEIC part number; left out, the server takes the next free one. */
  partNo?: number;
  title: string;
  description?: string;
  orderIndex: number;
}

export interface UpdatePartRequest {
  title?: string;
  description?: string;
  orderIndex?: number;
}

export interface QuestionGroup {
  id: string;
  part_id: string;
  title: string;
  instructions: string;
  audio_url?: string;
  order_index: number;
}

export interface CreateQuestionGroupRequest {
  title: string;
  instructions: string;
  audioUrl?: string;
  imageUrl?: string;
  orderIndex: number;
}

export interface UpdateQuestionGroupRequest {
  title?: string;
  instructions?: string;
  audioUrl?: string;
  imageUrl?: string;
  orderIndex?: number;
}

export interface AssignmentQuestion {
    id: string;
    question_group_id: string;
    question_text: string;
    explanation: string;
    question_type: string;
    score: number;
    order_index: number;
}

export interface CreateQuestionRequest {
  questionText: string;
  explanation: string;
  questionType: string;
  score: number;
  orderIndex: number;
}

export interface UpdateQuestionRequest {
  questionText?: string;
  explanation?: string;
  questionType?: string;
  score?: number;
  orderIndex?: number;
}

/** A question with all of its options, saved in one request. */
export interface QuestionContentRequest {
  questionText: string;
  explanation: string;
  score: number;
  options: { label: string; text: string; isCorrect: boolean }[];
}

export interface QuestionOption {
  id: string;
  question_id: string;
  option_label: string;
  option_text: string;
  is_correct: boolean;
  order_index: number;
}

export interface CreateOptionRequest {
  optionLabel: string;
  optionText: string;
  isCorrect: boolean;
  orderIndex: number;
}

export interface UpdateOptionRequest {
  optionLabel?: string;
  optionText?: string;
  isCorrect?: boolean;
  orderIndex?: number;
}

/* ── Attempt (student exam-taking) ── */

export type AttemptStatus = "in_progress" | "submitted" | "expired";
export type AttemptType = "official" | "practice";

export interface AttemptData {
  attempt_id: string;
  assignment_id: string;
  student_id: string;
  status: AttemptStatus;
  /** "official" = lần làm chính thức, "practice" = luyện lại */
  attempt_type: AttemptType;
  /** Thứ tự lần làm: 1 = official, 2,3,... = practice */
  attempt_no: number;
  started_at: string;
  submitted_at?: string | null;
}

/** Một bản ghi lịch sử làm bài (hiển thị trong history panel) */
export interface AttemptRecord {
  attempt_id: string;
  attempt_type: AttemptType;
  attempt_no: number;
  status: AttemptStatus;
  score: number | null;
  total_correct: number | null;
  total_questions: number | null;
  started_at: string;
  submitted_at: string | null;
}

/** Kết quả trả về từ GET /assignments/:id/history */
export interface AssignmentHistory {
  official: AttemptRecord | null;
  practices: AttemptRecord[];
}

export interface SavedAnswer {
  questionId: string;
  selectedOptionId: string;
}

export interface SaveAnswerRequest {
  questionId: string;
  selectedOptionId: string;
}

export interface UpdateAnswerRequest {
  selectedOptionId: string;
}

export interface AttemptProgress {
  answered: number;
  total: number;
  remaining: number;
  percentage: number;
}

export interface SubmitResult {
  score: number;
  correct: number;
  total: number;
  /** Server timestamp khi bắt đầu (để tính thời gian làm bài chính xác) */
  startedAt?: string;
  /** Server timestamp khi nộp */
  submittedAt?: string;
}

export interface AttemptResult {
  score: number;
  correct: number;
  wrong: number;
  submittedAt: string;
}

/* ── Full assignment (GET /assignments/:id/full) ── */
export interface FullQuestionOption {
  option_id: string;
  question_id: string;
  option_label: string;
  option_text: string;
  is_correct: boolean;
  order_index: number;
}

export interface FullQuestion {
  question_id: string;
  group_id: string;
  question_text: string;
  explanation: string | null;
  score: string | number;
  order_index: number;
  question_type: string;
  question_options: FullQuestionOption[];
}

export interface FullQuestionGroup {
  group_id: string;
  part_id: string;
  title: string;
  instructions: string | null;
  audio_url: string | null;
  audio_duration_seconds: number | null;
  transcript: string | null;
  transcript_hidden: boolean;
  image_url: string | null;
  order_index: number;
  material_id: string | null;
  image_material_id: string | null;
  assignment_questions: FullQuestion[];
}

export interface FullPart {
  part_id: string;
  assignment_id: string;
  part_no: number;
  title: string;
  description: string | null;
  order_index: number;
  question_groups: FullQuestionGroup[];
}

export interface FullAssignment {
  assignment_id: string;
  session_id: string;
  title: string;
  description: string | null;
  assignment_type: string;
  total_score: string | number;
  is_published: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  assignment_parts: FullPart[];
}
