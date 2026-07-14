export interface StudySet {
  study_set_id: string;
  title: string;
  description: string;
  visibility: "public" | "private";
  total_terms: number;
  created_at?: string;
}

export interface Flashcard {
  term_id: string;
  term: string;
  definition: string;
  pronunciation?: string;
  part_of_speech?: string;
  image_url?: string;
  audio_url?: string;
  example?: string;
  example_translation?: string;
  note?: string;
  order_index?: number;
}

export interface LearnQuestion {
  termId?: string;
  term_id?: string;
  term?: string;
  prompt?: string;
  questionText?: string;
  question_text?: string;
  definition?: string;
  options?: string[];
  choices?: string[];
  explanation?: string;
}

export interface LearnStartResponse {
  progress: Record<string, unknown>;
  firstQuestion: LearnQuestion;
}

export interface AnswerResult {
  correct?: boolean;
  isCorrect?: boolean;
  explanation?: string;
  correctAnswer?: string;
  nextQuestion?: LearnQuestion;
}

export interface MatchGame {
  left: Array<Pick<Flashcard, "term_id" | "term"> & Record<string, unknown>>;
  right: Array<{ definition: string; term_id?: string; termId?: string } & Record<string, unknown>>;
}

export type TestQuestionType = "multiple_choice" | "written" | "true_false";

export interface TestQuestion {
  termId?: string;
  term_id?: string;
  type: TestQuestionType;
  term?: string;
  prompt?: string;
  questionText?: string;
  question_text?: string;
  definition?: string;
  promptDefinition?: string;
  options?: string[];
  choices?: string[];
}

export interface TestAnswer {
  termId: string;
  type: TestQuestionType;
  userAnswer: string | boolean;
  promptDefinition?: string;
}

export interface TestResult {
  score?: number;
  accuracy?: number;
  correctCount?: number;
  correct_count?: number;
  totalQuestions?: number;
  total_questions?: number;
  results?: unknown[];
  correctAnswers?: unknown[];
  incorrectAnswers?: unknown[];
  correct_answers?: unknown[];
  incorrect_answers?: unknown[];
}

export interface StudySetProgress {
  masteredWords?: number;
  mastered_words?: number;
  learningWords?: number;
  learning_words?: number;
  needReview?: number;
  need_review?: number;
  accuracy?: number;
  studyStreak?: number;
  study_streak?: number;
  totalStudyTime?: number;
  total_study_time?: number;
  weeklyLearning?: Array<{ label?: string; date?: string; value?: number; count?: number }>;
  weekly_learning?: Array<{ label?: string; date?: string; value?: number; count?: number }>;
  accuracyChart?: Array<{ label?: string; date?: string; value?: number; accuracy?: number }>;
  accuracy_chart?: Array<{ label?: string; date?: string; value?: number; accuracy?: number }>;
  learnedWords?: Array<{ label?: string; date?: string; value?: number; count?: number }>;
  learned_words?: Array<{ label?: string; date?: string; value?: number; count?: number }>;
}

export interface StudyHistoryItem {
  id?: string;
  date?: string;
  created_at?: string;
  studySet?: string;
  study_set?: string;
  study_set_title?: string;
  mode?: string;
  learningMode?: string;
  learning_mode?: string;
  score?: number;
  accuracy?: number;
  studyTime?: number;
  study_time?: number;
}

export interface StudyStatistics {
  masteredWords?: number;
  mastered_words?: number;
  learningWords?: number;
  learning_words?: number;
  needReview?: number;
  need_review?: number;
  accuracy?: number;
  studyStreak?: number;
  study_streak?: number;
  totalStudyTime?: number;
  total_study_time?: number;
  weeklyLearning?: Array<{ label?: string; date?: string; value?: number; count?: number }>;
  weekly_learning?: Array<{ label?: string; date?: string; value?: number; count?: number }>;
  accuracyChart?: Array<{ label?: string; date?: string; value?: number; accuracy?: number }>;
  accuracy_chart?: Array<{ label?: string; date?: string; value?: number; accuracy?: number }>;
  learnedWords?: Array<{ label?: string; date?: string; value?: number; count?: number }>;
  learned_words?: Array<{ label?: string; date?: string; value?: number; count?: number }>;
  favoriteStudySets?: StudySet[];
  favorite_study_sets?: StudySet[];
  recentlyStudied?: StudySet[];
  recently_studied?: StudySet[];
  continueLearning?: StudySet & { progress?: number; needReview?: number; need_review?: number };
  continue_learning?: StudySet & { progress?: number; needReview?: number; need_review?: number };
  wordsLearned?: number;
  words_learned?: number;
}