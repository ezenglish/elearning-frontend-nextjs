import api from "@/src/lib/axios";
import { ScheduleSession } from "@/src/types/session.type";

export const teacherService = {
  getSchedule: async (from?: string, to?: string): Promise<ScheduleSession[]> => {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;
    const response = await api.get("/teachers/schedule", { params });
    return response.data;
  },

  getScheduleToday: async (): Promise<ScheduleSession[]> => {
    const response = await api.get("/teachers/schedule/today");
    return response.data;
  },

  getScheduleWeek: async (): Promise<ScheduleSession[]> => {
    const response = await api.get("/teachers/schedule/week");
    return response.data;
  },

  getSessionDetail: async (sessionId: string): Promise<ScheduleSession | null> => {
    const response = await api.get(`/teachers/sessions/${sessionId}`);
    return response.data;
  },

  getMyCourses: async () => {
    const response = await api.get("/teachers/me/courses");
    return response.data;
  },

  getMyClasses: async () => {
    const response = await api.get("/teachers/me/classes");
    return response.data;
  },
};