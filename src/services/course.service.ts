import api from "@/src/lib/axios";
import type { Course, CreateCourseRequest } from "@/src/types/course.type";

function normalizeCourse(raw: Record<string, unknown>): Course {
  return {
    ...raw,

    // Luôn đảm bảo frontend chỉ dùng course.id
    id: String(raw.id ?? raw.course_id ?? ""),

    // Nếu muốn thì normalize thêm các trường khác
    title: String(raw.title ?? ""),
    description: String(raw.description ?? ""),
    short_description: String(raw.short_description ?? ""),
    language: String(raw.language ?? ""),
    price: Number(raw.price ?? 0),
  } as Course;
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
    const res = await api.get("/courses");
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
};
