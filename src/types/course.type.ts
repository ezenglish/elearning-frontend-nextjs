export type CourseLevel = "beginner" | "intermediate" | "advanced";

export interface CreateCourseRequest {
  title: string;
  slug: string;
  category_id: string;
  short_description: string;
  description: string;
  thumbnail_url: string;
  trailer_url: string;
  level: CourseLevel;
  language: string;
  price: number;
  original_price: number;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  short_description: string;
  description: string;
  thumbnail_url: string;
  trailer_url: string;
  level: CourseLevel;
  language: string;
  price: number;
  original_price: number;
  created_at?: string;
  updated_at?: string;
}
