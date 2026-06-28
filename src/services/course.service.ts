import api from "@/src/lib/axios";
import type { Course, CreateCourseRequest } from "@/src/types/course.type";

function normalizeCourseList(data: unknown): Course[] {
  if (Array.isArray(data)) return data as Course[];
  if (data && typeof data === "object") {
    const wrapped = data as { data?: unknown; items?: unknown };
    if (Array.isArray(wrapped.data)) return wrapped.data as Course[];
    if (Array.isArray(wrapped.items)) return wrapped.items as Course[];
  }
  return [];
}

export const courseService = {
  list: async (): Promise<Course[]> => {
    const res = await api.get("/courses");
    return normalizeCourseList(res.data);
  },

  create: async (payload: CreateCourseRequest): Promise<Course> => {
    const res = await api.post("/courses", payload);
    return res.data;
  },
};
