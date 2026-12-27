import api from "@/lib/axios";
import { ScheduleSession } from "@/types/session.type";

export interface TeacherStudent {
  studentId: string;
  fullName: string;
  email: string;
  classId: string;
  className: string;
  attendedSessions: number;
  markedSessions: number;
}

export const teacherService = {
  getMyStudents: async (): Promise<TeacherStudent[]> => {
    const response = await api.get("/teachers/me/students");
    return response.data;
  },

  getOverview: async (): Promise<{
    unmarkedSessions: number;
    submissionsLast7Days: number;
  }> => {
    const response = await api.get("/teachers/me/overview");
    return response.data;
  },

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