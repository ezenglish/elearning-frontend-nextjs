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

export interface StudyHistoryItem {
  id: string;
  date: string;
  mode: string;
  score: number;
  created_at?: string;
  learningMode?: string;
  learning_mode?: string;
  studySet?: string;
  study_set?: string;
  study_set_title?: string;
  accuracy?: number;
  studyTime?: number;
  study_time?: number;
}

export interface StudySetProgress {
  mastered: number;
  learning: number;
  notStudied: number;
  total: number;
  weeklyLearning?: any;
  weekly_learning?: any;
  accuracyChart?: any;
  accuracy_chart?: any;
  learnedWords?: any;
  learned_words?: any;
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
}

export interface StudyStatistics {
  totalTimeStudied: number;
  total_time_studied?: number;
  totalTermsMastered: number;
  total_terms_mastered?: number;
  studyStreaks: number;
  study_streaks?: number;
  continueLearning?: StudySet;
  continue_learning?: StudySet;
  favoriteStudySets?: StudySet[];
  favorite_study_sets?: StudySet[];
  recentlyStudied?: StudySet[];
  recently_studied?: StudySet[];
  needReview?: number;
  need_review?: number;
  wordsLearned?: number;
  words_learned?: number;
  accuracy?: number;
  totalStudyTime?: number;
  total_study_time?: number;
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