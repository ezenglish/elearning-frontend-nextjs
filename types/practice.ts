export interface ExamBook {
  book_id: string;
  title: string;
  publisher?: string;
  year?: number;
  thumbnail_url?: string;
  description?: string;
  total_tests: number;
}

export type AttemptMode = "exam" | "practice" | "retry_wrong";

export interface ActiveAttempt {
  attemptId: string;
  mode: AttemptMode;
  status: string;
  startedAt: string | Date;
}

export interface TestStatistics {
  total_attempts: number;
  user_attempt_count: number;
  best_exam_score: number;
  latest_exam_score: number;
}

export interface ExamTestInBook {
  id: string;
  title: string;
  testNo: number;
  durationMinutes: number;
  totalQuestions: number;
  bestScore: number;
  totalAttempts: number;
  userAttemptCount: number;
  userExamAttemptCount?: number;
  latestExamScore: number;
  hasInProgress: boolean;
  activeAttempt: ActiveAttempt | null;
  activeExamAttempt?: ActiveAttempt | null;
  activePracticeAttempt?: ActiveAttempt | null;
  statistics: TestStatistics;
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

export interface PracticeAttempt {
  attemptId: string;
  resumed?: boolean;
  mode?: AttemptMode;
  status?: string;
  started_at?: string | Date;
  durationMinutes?: number;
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

export interface PracticeResult {
  attempt_id: string;
  test_id: string;
  status: string;
  submitted_at?: string;
  score: number | null;
  listening: {
    score: number | null;
    correct: number;
    wrong: number;
    skipped: number;
    total: number;
  };
  reading: {
    score: number | null;
    correct: number;
    wrong: number;
    skipped: number;
    total: number;
  };
  total: {
    correct: number;
    wrong: number;
    skipped: number;
    total: number;
    accuracy: number;
  };
  parts: Array<{
    part: number;
    section: 'listening' | 'reading';
    correct: number;
    wrong: number;
    skipped: number;
    total: number;
    accuracy: number;
  }>;
}


export interface TestHistoryItem {
  attempt_id: string;
  mode: string;
  status: string;
  score?: number;
  listening_score?: number;
  reading_score?: number;
  total_correct?: number;
  total_wrong?: number;
  total_skipped?: number;
  time_spent_seconds?: number;
  started_at?: string;
  submitted_at?: string;
  selected_parts?: number[] | null;
}
