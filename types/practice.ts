export interface ExamBook {
  book_id: string;
  title: string;
  publisher?: string;
  year?: number;
  thumbnail_url?: string;
  description?: string;
  total_tests: number;
}

export interface ExamTestInBook {
  id: string;
  title: string;
  testNo: number;
  durationMinutes: number;
  totalQuestions: number;
  bestScore: number;
  totalAttempts: number;
  hasInProgress: boolean;
}

export interface ExamBookWithTests {
  id: string;
  title: string;
  publisher?: string;
  totalTests: number;
  tests: ExamTestInBook[];
}

export interface ExamTest {
  id: string;
  title: string;
  testNo: number;
  durationMinutes: number;
  totalQuestions: number;
  bestScore?: number;
  totalAttempts?: number;
  bestTimeSeconds?: number;
  lastAttemptAt?: string;
}

export type AttemptMode = "mock" | "practice";

export interface PracticeAttempt {
  attemptId: string;
}

export interface QuestionOption {
  id: string;
  label: string;
  text: string;
}

export interface PracticeQuestion {
  id: string;
  number: number;
  partNo: number;
  text?: string;
  imageUrl?: string;
  audioUrl?: string;
  passage?: string;
  groupId?: string;
  groupTitle?: string;
  instruction?: string;
  options: QuestionOption[];
}

export interface PracticeGroup {
  id: string;
  title?: string;
  passage?: string;
  questions: PracticeQuestion[];
}

export interface PracticePart {
  partNo: number;
  groups: PracticeGroup[];
  questions: PracticeQuestion[];
}

export interface PracticeReview {
  attemptId: string;
  score?: number;
  totalQuestions?: number;
  correctAnswers?: number;
  submittedAt?: string;
  questions?: PracticeQuestion[];
  answers?: Record<string, string>;
}

export interface TestHistoryItem {
  attempt_id: string;
  mode: string;
  status: string;
  score?: number;
  total_questions?: number;
  correct_answers?: number;
  time_spent_seconds?: number;
  submitted_at?: string;
}
