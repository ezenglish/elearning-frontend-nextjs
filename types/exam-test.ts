export interface OptionResponse {
  option_id: string;
  option_label: string;
  option_text: string;
  option_text_vi?: string | null;
  is_correct?: boolean; // only in practice and review mode
}

export interface QuestionResponse {
  question_id: string;
  /** Number printed in the test, the same whichever parts are shown. */
  question_no?: number;
  question_text: string;
  question_text_vi?: string | null;
  explanation?: string | null; // only in practice and review mode
  explanation_vi?: string | null;
  skill_name?: string | null; // only in practice and review mode
  options: OptionResponse[];
}

export interface QuestionGroupResponse {
  group_id: string;
  title: string | null;
  passage_text: string | null;
  passage_title?: string | null;
  image_url: string | null;
  audio_url: string | null;
  transcript?: string | null;
  transcript_vi?: string | null;
  instructions?: string | null;
  questions: QuestionResponse[];
}

export interface PartResponse {
  part_no: number;
  title: string | null;
  groups: QuestionGroupResponse[];
}

export interface TestMetaResponse {
  title: string;
  duration_minutes: number;
  total_questions: number;
  book: string;
  parts: {
    part_no: number;
    title: string | null;
    total_questions: number;
  }[];
}

export interface FullTestResponse {
  test_id: string;
  parts: PartResponse[];
}