export interface StudySet {
  set_id: string;
  title: string;
  description?: string;
  created_at: string;
  updated_at: string;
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