import api from "@/lib/axios";
import { triggerBlobDownload } from "@/services/material.service";
import type {
  ExamQuestion,
  QuestionContentPayload,
  QuestionSkill,
  SupplementResult,
} from "@/types/exam-content";

/** Explanations, translations and labels of the questions in the exam bank. */
export const examContentService = {
  getQuestions: async (assignmentId: string): Promise<ExamQuestion[]> =>
    (await api.get(`/teacher/exam-assignments/${assignmentId}/questions`)).data,

  saveContent: async (questionId: string, payload: QuestionContentPayload): Promise<void> => {
    await api.put(`/teacher/exam-questions/${questionId}/content`, payload);
  },

  getSkills: async (): Promise<QuestionSkill[]> => (await api.get("/teacher/exam-skills")).data,

  createSkill: async (payload: { name: string; parts: number[]; is_grammar: boolean }): Promise<void> => {
    await api.post("/teacher/exam-skills", payload);
  },

  deleteSkill: async (skillId: string): Promise<void> => {
    await api.delete(`/teacher/exam-skills/${skillId}`);
  },

  /** `skillId` null removes the label. */
  setSkill: async (assignmentId: string, questionIds: string[], skillId: string | null): Promise<void> => {
    await api.put(`/teacher/exam-assignments/${assignmentId}/skills`, {
      question_ids: questionIds,
      skill_id: skillId,
    });
  },

  downloadExcel: async (assignmentId: string, title: string): Promise<void> => {
    const response = await api.get(`/teacher/exam-assignments/${assignmentId}/export`, { responseType: "blob" });
    triggerBlobDownload(response.data as Blob, `${title.replace(/[\\/:*?"<>|]+/g, "-")}.xlsx`);
  },

  /** With `preview` the file is only checked. */
  supplement: async (assignmentId: string, file: File, preview: boolean): Promise<SupplementResult> => {
    const form = new FormData();
    form.append("file", file);
    return (await api.post(`/teacher/exam-assignments/${assignmentId}/supplement`, form, { params: { preview } })).data;
  },
};
