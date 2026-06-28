import api from "@/src/lib/axios";
import type { Course, CreateCourseRequest } from "@/src/types/course.type";

export const courseService = {
  create: async (payload: CreateCourseRequest): Promise<Course> => {
    const res = await api.post("/courses", payload);
    return res.data;
  },
};
