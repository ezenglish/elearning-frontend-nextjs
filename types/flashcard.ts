/** A word whose review date has come. */
export interface DueTerm {
  term_id: string;
  term: string;
  definition: string;
  pronunciation: string | null;
  part_of_speech: string | null;
  example: string | null;
  example_translation: string | null;
  audio_url: string | null;
  image_url: string | null;
  study_set_title: string;
}

export interface StudySet {
  set_id?: string;
  study_set_id: string;
  title: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
  total_terms: number;
  visibility?: "public" | "private";
}

export interface LearnQuestion {
  termId?: string;
  term_id?: string;
  prompt: string;
  term: string;
  definition: string;
  options?: string[];
  choices?: string[];
  explanation?: string;
  example?: string;
  note?: string;
}

export interface AnswerResult {
  correct?: boolean;
  isCorrect?: boolean;
  explanation?: string;
  correctAnswer?: string;
  nextQuestion?: LearnQuestion;
}

export interface LearnStartResponse {
  firstQuestion: LearnQuestion;
}

export interface MatchGame {
  pairs: Array<{ termId: string; term: string; definition: string }>;
}

/** One answered term. */
export interface StudyHistoryItem {
  history_id: string;
  study_mode: string;
  is_correct: boolean | null;
  response_time_ms: number | null;
  created_at: string;
  study_terms: { term: string; definition: string; study_set_id: string };
}

export interface StudySetProgress {
  total_terms: number;
  mastered_terms: number;
  learning_terms: number;
  need_review: number;
  /** Prisma Decimal, serialized as a string. */
  accuracy: string;
}

export interface TermWithProgress {
  term_id: string;
  /** At most one row: the current user's. */
  term_progress: Array<{ starred: boolean | null; mastered: boolean | null }>;
}

export interface RecentStudySet {
  study_set_id: string;
  title: string;
  description?: string | null;
  total_terms: number;
  mastered_terms: number;
  last_studied_at: string;
}

export interface StudyStatistics {
  totalMastered: number;
  totalStudiedTerms: number;
  totalStudySets: number;
  completedStudySets: number;
  totalAnswers: number;
  overallAccuracy: number;
  recentlyStudied: RecentStudySet[];
}

export type TestQuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "WRITTEN" | "multiple_choice" | "true_false" | "written";

export interface TestQuestion {
  id?: string;
  type: TestQuestionType;
  prompt?: string;
  options?: string[];
  choices?: string[];
  termId?: string;
  term_id?: string;
  term?: string;
  definition?: string;
  correctAnswer?: string;
  correct_answer?: string;
  promptDefinition?: string;
  questionText?: string;
  question_text?: string;
  instruction?: string;
}

export interface TestAnswer {
  questionId?: string;
  answer?: string;
  termId?: string;
  term_id?: string;
  type?: TestQuestionType;
  userAnswer?: string | boolean;
  user_answer?: string | boolean;
  promptDefinition?: string;
  prompt_definition?: string;
}

export interface TestResult {
  score?: number;
  correctAnswers?: number;
  correct_answers?: number;
  correctCount?: number;
  correct_count?: number;
  totalQuestions?: number;
  total_questions?: number;
  results?: unknown[];
  accuracy?: number;
}

export interface Flashcard {
  term_id: string;
  set_id: string;
  term: string;
  definition: string;
  pronunciation?: string;
  part_of_speech?: string;
  example?: string;
  example_translation?: string;
  note?: string;
  image_url?: string;
  audio_url?: string;
  order_index?: number;
}