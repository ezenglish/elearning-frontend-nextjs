import axios from "axios";
import { ClassItem, StudentInClass, ClassSessionItem } from "@/types/class";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
const getHeaders = () => {
  const token = localStorage.getItem("access_token");

  return token
    ? {
      Authorization: `Bearer ${token}`,
    }
    : {};
};

export const classService = {
  // --- Classes ---

  createClass: async (data: { 
    className: string; 
    courseId: string; 
    classCode: string;
    classType: string;
    maxStudents: number;
  }) => {
    const response = await axios.post<ClassItem>(`${API_BASE_URL}/classes`, data, { headers: getHeaders() });
    return response.data;
  },

  getTeacherClasses: async () => {
    const response = await axios.get<ClassItem[]>(`${API_BASE_URL}/teachers/me/classes`, { headers: getHeaders() });
    return response.data;
  },

  getClassDetails: async (classId: string) => {
    const response = await axios.get<ClassItem>(`${API_BASE_URL}/classes/${classId}`, { headers: getHeaders() });
    return response.data;
  },

  updateClass: async (classId: string, data: Partial<ClassItem>) => {
    const response = await axios.patch<ClassItem>(`${API_BASE_URL}/classes/${classId}`, data, { headers: getHeaders() });
    return response.data;
  },

  deleteClass: async (classId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/classes/${classId}`, { headers: getHeaders() });
    return response.data;
  },

  // --- Students in Class ---

  addStudentByEmail: async (classId: string, data: { email: string }) => {
    const response = await axios.post<StudentInClass>(`${API_BASE_URL}/classes/${classId}/students`, data, { headers: getHeaders() });
    return response.data;
  },

  addBulkStudents: async (classId: string, data: { emails: string[] }) => {
    const response = await axios.post(`${API_BASE_URL}/classes/${classId}/students/bulk`, data, { headers: getHeaders() });
    return response.data;
  },

  getClassStudents: async (classId: string, search?: string) => {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    const response = await axios.get<StudentInClass[]>(`${API_BASE_URL}/classes/${classId}/students${query}`, { headers: getHeaders() });
    return response.data;
  },

  removeStudent: async (classId: string, studentId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/classes/${classId}/students/${studentId}`, { headers: getHeaders() });
    return response.data;
  },

  // --- Class Sessions ---

  getSessions: async (classId: string, query?: Record<string, any>) => {
    const response = await axios.get(`${API_BASE_URL}/classes/${classId}/sessions`, { 
      headers: getHeaders(),
      params: query,
    });
    return response.data;
  },

  getSessionDetails: async (sessionId: string) => {
    const response = await axios.get(`${API_BASE_URL}/sessions/${sessionId}`, { headers: getHeaders() });
    return response.data;
  },

  createSession: async (classId: string, data: any) => {
    const response = await axios.post(`${API_BASE_URL}/classes/${classId}/sessions`, data, { headers: getHeaders() });
    return response.data;
  },

  updateSession: async (sessionId: string, data: any) => {
    const response = await axios.patch(`${API_BASE_URL}/sessions/${sessionId}`, data, { headers: getHeaders() });
    return response.data;
  },

  deleteSession: async (sessionId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/sessions/${sessionId}`, { headers: getHeaders() });
    return response.data;
  },

  generateSchedule: async (classId: string, data: { startDate: string, weekdays: number[], startTime: string, endTime?: string, room?: string, meetingUrl?: string }) => {
    const response = await axios.post(`${API_BASE_URL}/classes/${classId}/generate-schedule`, data, { headers: getHeaders() });
    return response.data;
  },

  previewSchedule: async (classId: string, data: { startDate: string, weekdays: number[], startTime: string, endTime?: string, room?: string, meetingUrl?: string }) => {
    const response = await axios.post(`${API_BASE_URL}/classes/${classId}/schedule/preview`, data, { headers: getHeaders() });
    return response.data;
  },

  regenerateSchedule: async (classId: string, data: { startDate: string, weekdays: number[], startTime: string, endTime?: string, room?: string, meetingUrl?: string, fingerprint: string }) => {
    const response = await axios.post(`${API_BASE_URL}/classes/${classId}/schedule/regenerate`, data, { headers: getHeaders() });
    return response.data;
  },

  createExtraSession: async (classId: string, data: { date: string, time: string, room?: string, meetingUrl?: string }) => {
    const response = await axios.post(`${API_BASE_URL}/classes/${classId}/extra-session`, data, { headers: getHeaders() });
    return response.data;
  },

  rescheduleSession: async (sessionId: string, data: { newDate: string, newStartTime: string, newEndTime?: string }) => {
    const response = await axios.patch(`${API_BASE_URL}/sessions/${sessionId}/reschedule`, data, { headers: getHeaders() });
    return response.data;
  },

  cancelSession: async (sessionId: string) => {
    const response = await axios.patch(`${API_BASE_URL}/sessions/${sessionId}/cancel`, {}, { headers: getHeaders() });
    return response.data;
  },

  completeSession: async (sessionId: string) => {
    const response = await axios.patch(`${API_BASE_URL}/sessions/${sessionId}/complete`, {}, { headers: getHeaders() });
    return response.data;
  },

  shiftFutureSessions: async (sessionId: string, data: { days?: number, hours?: number }) => {
    const response = await axios.patch(`${API_BASE_URL}/sessions/${sessionId}/shift`, data, { headers: getHeaders() });
    return response.data;
  }
};
