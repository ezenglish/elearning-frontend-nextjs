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
