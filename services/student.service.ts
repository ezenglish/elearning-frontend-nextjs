import api from "@/lib/axios";
export interface StudentScheduleItem {
  sessionId: string;
  date: string;
  startTime: string;
  endTime: string;
  courseName: string;
  className: string;
  lessonTitle: string;
  teacherName: string;
  room: string | null;
  meetingUrl: string | null;
  status: string;
  attended: boolean;
}

export interface StudentOverview {
  attendedSessions: number;
  markedSessions: number;
  lastExam: { score: number | null; correct: number | null; submittedAt: string } | null;
  pendingHomework: {
    assignmentId: string;
    title: string;
    lessonTitle: string;
    courseTitle: string;
  }[];
}

export const studentService = {
  getOverview: async (): Promise<StudentOverview> => {
    const response = await api.get("/students/me/overview");
    return response.data;
  },

  getSchedule: async (from?: string, to?: string): Promise<StudentScheduleItem[]> => {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;
    const response = await api.get("/students/schedule", { params });
    return response.data;
  },

  getScheduleToday: async (): Promise<StudentScheduleItem[]> => {
    const response = await api.get("/students/schedule/today");
    return response.data;
  },

  getScheduleUpcoming: async (): Promise<StudentScheduleItem[]> => {
    const response = await api.get("/students/schedule/upcoming");
    return response.data;
  },

  getSessionDetail: async (sessionId: string) => {
    const response = await api.get(`/students/sessions/${sessionId}`);
    return response.data;
  },

  getMyCourses: async () => {
    const response = await api.get("/students/me/courses");
    return response.data;
  },

  getMyClasses: async () => {
    const response = await api.get("/students/me/classes");
    return response.data;
  },

  getClassDetail: async (classId: string) => {
    const response = await api.get(`/students/classes/${classId}`);
    return response.data;
  },
};
