export interface OptionResponse {
  option_id: string;
  option_label: string;
  option_text: string;
  is_correct?: boolean; // only in review mode
}

export interface QuestionResponse {
  question_id: string;
  question_text: string;
  explanation?: string; // only in review mode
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