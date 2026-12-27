import api from "@/lib/axios";
import type { Course, CreateCourseRequest, CourseLevel} from "@/types/course.type";

function normalizeCourse(raw: Record<string, unknown>): Course {
  const course =
    (raw.course as Record<string, unknown> | undefined) ?? raw;

  const category =
    (course.category as Record<string, unknown> | undefined) ?? {};

  return {
    id: String(course.course_id ?? course.id ?? ""),
    title: String(course.title ?? ""),
    slug: String(course.slug ?? ""),
    category_id: String(category.category_id ?? course.category_id ?? ""),

    short_description: String(course.short_description ?? ""),
    description: String(course.description ?? ""),

    thumbnail_url: String(course.thumbnail_url ?? ""),
    trailer_url: String(course.trailer_url ?? ""),

    level: (course.level as CourseLevel) ?? "beginner",
    language: String(course.language ?? ""),

    price: Number(course.price ?? 0),
    original_price: Number(course.original_price ?? 0),

    created_at: course.created_at
      ? String(course.created_at)
      : undefined,

    updated_at: course.updated_at
      ? String(course.updated_at)
      : undefined,
  };
}

function normalizeCourseList(data: unknown): Course[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as { data?: unknown; items?: unknown }).data ??
         (data as { data?: unknown; items?: unknown }).items)
      : [];

  if (!Array.isArray(items)) return [];

  return items.map((item) =>
    normalizeCourse(item as Record<string, unknown>)
  );
}

export const courseService = {
  list: async (): Promise<Course[]> => {
    const res = await api.get("/courses", { params: { limit: 100 } });
    return normalizeCourseList(res.data);
  },

  getById: async (id: string): Promise<Course> => {
    const res = await api.get(`/courses/${id}`);
    return normalizeCourse(res.data as Record<string, unknown>);
  },

  create: async (payload: CreateCourseRequest): Promise<Course> => {
    const res = await api.post("/courses", payload);
    return normalizeCourse(res.data as Record<string, unknown>);
  },

  /** Danh sách khóa học học sinh đang đăng ký (Bearer token tự động đính kèm qua interceptor) */
  getEnrolled: async (): Promise<Course[]> => {
    const res = await api.get("/students/me/courses");
    return normalizeCourseList(res.data);
  },

  /** Lấy danh sách categories */
  getCategories: async (): Promise<Array<{
    category_id: string;
    category_name: string;
    slug: string;
    description?: string;
  }>> => {
    const res = await api.get("/courses/categories");
    return res.data;
  },
};
