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

  getSessions: async (classId: string) => {
    const response = await axios.get<ClassSessionItem[]>(`${API_BASE_URL}/classes/${classId}/sessions`, { headers: getHeaders() });
    return response.data;
  },

  createSession: async (classId: string, data: { lessonPlanId?: string; sessionDate: string; startTime: string; }) => {
    const response = await axios.post<ClassSessionItem>(`${API_BASE_URL}/classes/${classId}/sessions`, data, { headers: getHeaders() });
    return response.data;
  },

  updateSession: async (classId: string, sessionId: string, data: { lessonPlanId?: string; sessionDate?: string; startTime?: string; }) => {
    const response = await axios.patch<ClassSessionItem>(`${API_BASE_URL}/classes/${classId}/sessions/${sessionId}`, data, { headers: getHeaders() });
    return response.data;
  },

  deleteSession: async (classId: string, sessionId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/classes/${classId}/sessions/${sessionId}`, { headers: getHeaders() });
    return response.data;
  }
};
