import type { OptionResponse } from "@/types/exam-test";
import type { AttemptMode } from "@/types/practice";

/** Everything a student kept on one test. */
export interface TestMarks {
  bookmarks: string[];
  notes: Record<string, string>;
  test_note: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** A question shown on its own, outside its test. */
export interface ReviewQuestion {
  question_id: string;
  question_no: number;
  part_no: number;
  test?: {
    test_id: string;
    book_id: string;
    title: string | null;
    test_no: number;
    book_title: string;
  };
  group: {
    title: string | null;
    audio_url: string | null;
    image_url: string | null;
    passage_title: string | null;
    passage_text: string | null;
    transcript: string | null;
    transcript_vi: string | null;
  };
  question_text: string;
  question_text_vi: string | null;
  explanation: string | null;
  explanation_vi: string | null;
  options: OptionResponse[];
  skill_name: string | null;
  bookmarked: boolean;
  note: string;
  wrong_count?: number;
}

export interface ReviewPage {
  data: ReviewQuestion[];
  meta: PageMeta;
}

export interface WrongQuestionsPage extends ReviewPage {
  parts: { part_no: number; count: number }[];
  tests: {
    test_id: string;
    book_id: string;
    title: string | null;
    test_no: number;
    book_title: string;
    count: number;
  }[];
}

export interface ExamHistoryItem {
  attempt_id: string;
  mode: AttemptMode;
  status: string;
  score: number | null;
  total_correct: number | null;
  total_wrong: number | null;
  total_skipped: number | null;
  time_spent_seconds: number | null;
  selected_parts: number[] | null;
  skill_name: string | null;
  started_at: string;
  submitted_at: string | null;
  test: { test_id: string; book_id: string; title: string | null; test_no: number; book_title: string };
}

export interface ExamHistoryPage {
  data: ExamHistoryItem[];
  meta: PageMeta;
}

/** One kind of question: how the student does and where to practise it. */
export interface SkillProgress {
  skill_id: string;
  name: string;
  parts: number[];
  is_grammar: boolean;
  answered: number;
  correct: number;
  tests: { test_id: string; book_id: string; title: string; book_title: string; count: number }[];
}

export interface FullExamScore {
  attempt_id: string;
  test_title: string | null;
  submitted_at: string;
  score: number;
  listening_score: number | null;
  reading_score: number | null;
}
