import api from "@/lib/axios";
import type {
  ExamHistoryPage,
  FullExamScore,
  ReviewPage,
  SkillProgress,
  TestMarks,
  WrongQuestionsPage,
} from "@/types/review";

interface ListParams {
  page?: number;
  limit?: number;
  part?: number;
}

/** Saved questions, notes, wrong answers and past attempts of the student. */
export const reviewService = {
  getTestMarks: async (testId: string): Promise<TestMarks> =>
    (await api.get(`/exam-tests/${testId}/marks`)).data,

  setBookmark: async (questionId: string, saved: boolean): Promise<void> => {
    const url = `/questions/${questionId}/bookmark`;
    await (saved ? api.post(url) : api.delete(url));
  },

  /** Saving a blank note deletes it. */
  saveQuestionNote: async (questionId: string, content: string): Promise<void> => {
    await api.put(`/questions/${questionId}/note`, { content });
  },

  saveTestNote: async (testId: string, content: string): Promise<void> => {
    await api.put(`/exam-tests/${testId}/note`, { content });
  },

  getBookmarks: async (params: ListParams): Promise<ReviewPage> =>
    (await api.get("/users/me/bookmarks", { params })).data,

  getWrongQuestions: async (params: ListParams): Promise<WrongQuestionsPage> =>
    (await api.get("/users/me/wrong-questions", { params })).data,

  getExamHistory: async (params: ListParams): Promise<ExamHistoryPage> =>
    (await api.get("/users/me/exam-history", { params })).data,

  /** Kinds of question teachers have labelled in published tests. */
  getSkills: async (): Promise<SkillProgress[]> => (await api.get("/users/me/exam-skills")).data,

  /** Scores of finished full exams, oldest first. */
  getExamProgress: async (): Promise<FullExamScore[]> =>
    (await api.get("/users/me/exam-progress")).data,
};
