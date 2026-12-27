/** One question of a test in the exam bank, as the teacher edits it. */
export interface ExamQuestion {
  question_id: string;
  question_no: number;
  part_no: number;
  group_id: string;
  group_title: string | null;
  question_text: string;
  question_text_vi: string | null;
  explanation: string | null;
  explanation_vi: string | null;
  transcript: string | null;
  transcript_vi: string | null;
  skill_id: string | null;
  options: {
    option_id: string;
    option_label: string | null;
    option_text: string;
    option_text_vi: string | null;
    is_correct: boolean;
  }[];
}

export interface QuestionSkill {
  skill_id: string;
  name: string;
  parts: number[];
  is_grammar: boolean;
  question_count: number;
}

export interface QuestionContentPayload {
  question_text_vi: string;
  explanation: string;
  explanation_vi: string;
  transcript_vi?: string;
  options: { option_id: string; option_text_vi: string }[];
}

export interface SupplementResult {
  saved: boolean;
  explanations: number;
  translations: number;
  transcripts: number;
  skills: number;
  questions_without_row: number;
}
