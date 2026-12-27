import api from "@/lib/axios";
import { ClassDetails, ClassItem, StudentInClass, SessionAttendance, SessionStatus, TeacherClass, UpdateSessionParams } from "@/types/class";


export const classService = {
  // --- Classes ---

  createClass: async (data: { 
    className: string; 
    courseId: string; 
    classCode: string;
    classType: string;
    maxStudents: number;
  }) => {
    const response = await api.post<ClassItem>(`/classes`, data);
    return response.data;
  },

  getTeacherClasses: async () => {
    const response = await api.get<TeacherClass[]>(`/teachers/me/classes`);
    return response.data;
  },

  getClassDetails: async (classId: string) => {
    const response = await api.get<ClassDetails>(`/classes/${classId}`);
    return response.data;
  },

  updateClass: async (classId: string, data: Partial<ClassItem>) => {
    const response = await api.patch<ClassItem>(`/classes/${classId}`, data);
    return response.data;
  },

  deleteClass: async (classId: string) => {
    const response = await api.delete(`/classes/${classId}`);
    return response.data;
  },

  // --- Students in Class ---

  addStudentByEmail: async (classId: string, data: { email: string }) => {
    const response = await api.post<StudentInClass>(`/classes/${classId}/students`, data);
    return response.data;
  },

  addBulkStudents: async (classId: string, data: { emails: string[] }) => {
    const response = await api.post(`/classes/${classId}/students/bulk`, data);
    return response.data;
  },

  getClassStudents: async (classId: string, search?: string) => {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    const response = await api.get<StudentInClass[]>(`/classes/${classId}/students${query}`);
    return response.data;
  },

  removeStudent: async (classId: string, studentId: string) => {
    const response = await api.delete(`/classes/${classId}/students/${studentId}`);
    return response.data;
  },

  // --- Class Sessions ---

  getSessions: async (classId: string, query?: Record<string, any>) => {
    const response = await api.get(`/classes/${classId}/sessions`, { 
      params: query,
    });
    return response.data;
  },

  getSessionDetails: async (sessionId: string) => {
    const response = await api.get(`/sessions/${sessionId}`);
    return response.data;
  },

  createSession: async (classId: string, data: any) => {
    const response = await api.post(`/classes/${classId}/sessions`, data);
    return response.data;
  },

  updateSession: async (sessionId: string, data: UpdateSessionParams) => {
    // The API stores local wall-clock times and expects them as ISO values.
    const toIso = (time?: string) =>
      time ? `${data.sessionDate}T${time.slice(0, 5)}:00Z` : undefined;
    const response = await api.patch(`/sessions/${sessionId}`, {
      session_date: data.sessionDate,
      start_time: toIso(data.startTime),
      end_time: toIso(data.endTime),
      room: data.room ?? null,
      meeting_url: data.meetingUrl ?? null,
    });
    return response.data;
  },

  getAttendance: async (sessionId: string): Promise<SessionAttendance> => {
    const response = await api.get(`/sessions/${sessionId}/attendance`);
    return response.data;
  },

  saveAttendance: async (
    sessionId: string,
    records: { studentId: string; attended: boolean; comment?: string }[],
  ): Promise<SessionAttendance> => {
    const response = await api.put(`/sessions/${sessionId}/attendance`, { records });
    return response.data;
  },

  deleteSession: async (sessionId: string) => {
    const response = await api.delete(`/sessions/${sessionId}`);
    return response.data;
  },

  generateSchedule: async (classId: string, data: { startDate: string, weekdays: number[], startTime: string, endTime?: string, room?: string, meetingUrl?: string }) => {
    const response = await api.post(`/classes/${classId}/generate-schedule`, data);
    return response.data;
  },

  previewSchedule: async (classId: string, data: { startDate: string, weekdays: number[], startTime: string, endTime?: string, room?: string, meetingUrl?: string }) => {
    const response = await api.post(`/classes/${classId}/schedule/preview`, data);
    return response.data;
  },

  regenerateSchedule: async (classId: string, data: { startDate: string, weekdays: number[], startTime: string, endTime?: string, room?: string, meetingUrl?: string, fingerprint: string }) => {
    const response = await api.post(`/classes/${classId}/schedule/regenerate`, data);
    return response.data;
  },

  createExtraSession: async (classId: string, data: { date: string, time: string, room?: string, meetingUrl?: string }) => {
    const response = await api.post(`/classes/${classId}/extra-session`, data);
    return response.data;
  },

  rescheduleSession: async (sessionId: string, data: { newDate: string, newStartTime: string, newEndTime?: string }) => {
    const response = await api.patch(`/sessions/${sessionId}/reschedule`, data);
    return response.data;
  },

  cancelSession: async (sessionId: string, reason: string) => {
    const response = await api.patch(`/sessions/${sessionId}/cancel`, { reason });
    return response.data;
  },

  updateSessionStatus: async (sessionId: string, status: SessionStatus) => {
    const response = await api.patch(`/sessions/${sessionId}`, { status });
    return response.data;
  },

  shiftFutureSessions: async (sessionId: string, data: { days?: number, hours?: number }) => {
    const response = await api.patch(`/sessions/${sessionId}/shift`, data);
    return response.data;
  }
};
