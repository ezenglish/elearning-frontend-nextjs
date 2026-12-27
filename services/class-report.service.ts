import api from "@/lib/axios";
import { triggerBlobDownload } from "@/services/material.service";
import type { ClassHomeworkItem, ClassReport, StudentReport } from "@/types/class-report";

export const classReportService = {
  getHomework: async (classId: string): Promise<ClassHomeworkItem[]> =>
    (await api.get(`/classes/${classId}/homework`)).data,

  setDueDate: async (classId: string, assignmentId: string, dueDate: string | null) => {
    await api.put(`/classes/${classId}/homework/${assignmentId}/due-date`, { dueDate });
  },

  /** Without `studentIds`: everyone who has not handed in. */
  remind: async (
    classId: string,
    assignmentId: string,
    studentIds?: string[],
  ): Promise<{ sent: number; alreadyReminded: number }> =>
    (await api.post(`/classes/${classId}/homework/${assignmentId}/remind`, { studentIds })).data,

  getReport: async (classId: string): Promise<ClassReport> =>
    (await api.get(`/classes/${classId}/report`)).data,

  getStudent: async (classId: string, studentId: string): Promise<StudentReport> =>
    (await api.get(`/classes/${classId}/students/${studentId}/report`)).data,

  downloadReport: async (classId: string, className: string) => {
    const response = await api.get(`/classes/${classId}/report/export`, { responseType: "blob" });
    triggerBlobDownload(response.data as Blob, `Báo cáo ${className.replace(/[\\/:*?"<>|]+/g, "-")}.xlsx`);
  },
};
