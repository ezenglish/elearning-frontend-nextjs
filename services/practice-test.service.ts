import api from "@/lib/axios";
import { AttemptMode, AttemptState, ExamBook, ExamBookWithTests, ExamTest, PracticeAttempt, PracticeQuestion, PracticeResult, PracticeReview, TestHistoryItem } from "@/types/practice";

interface CreateAttemptPayload {
  testId: string;
  mode: AttemptMode;
  restartAttemptId?: string;
  selectedParts?: number[];
  /** Practice only the questions of this kind. */
  skillId?: string;
  /** A new retry takes at most this many wrong questions. */
  questionLimit?: number;
  durationMinutes?: number;
}

export const practiceTestService = {
  getBooks: async (): Promise<ExamBook[]> => {
    const response = await api.get("/exam-books");
    return response.data;
  },

  getBooksWithTests: async (): Promise<ExamBookWithTests[]> => {
    const response = await api.get("/exam-books/with-tests");
    return response.data;
  },

  getBookTests: async (bookId: string): Promise<ExamTest[]> => {
    const response = await api.get(`/exam-books/${bookId}/tests`);
    return response.data;
  },

  getTest: async (testId: string): Promise<ExamTest> => {
    const response = await api.get(`/exam-tests/${testId}`);
    return response.data;
  },

  createAttempt: async (payload: CreateAttemptPayload): Promise<PracticeAttempt> => {
    const response = await api.post("/exam-attempts", {
      test_id: payload.testId,
      mode: payload.mode,
      restart_attempt_id: payload.restartAttemptId,
      selected_parts: payload.selectedParts,
      skill_id: payload.skillId,
      question_limit: payload.questionLimit,
      duration_minutes: payload.durationMinutes,
    });
    return {
      attemptId: response.data.attempt_id,
      resumed: response.data.resumed,
      mode: response.data.mode,
      status: response.data.status,
      started_at: response.data.started_at,
      durationMinutes: response.data.duration_minutes,
    };
  },

  getQuestions: async (testId: string): Promise<PracticeQuestion[]> => {
    const response = await api.get(`/exam-tests/${testId}/questions`);
    return response.data;
  },

  saveAnswer: async (attemptId: string, payload: { question_id: string; selected_option_id: string; time_spent_seconds?: number }): Promise<void> => {
    await api.patch(`/exam-attempts/${attemptId}/answer`, payload);
  },

  /** `timeSpentSeconds` is only used for practice; exams follow the server clock. */
  submitAttempt: async (attemptId: string, timeSpentSeconds?: number): Promise<void> => {
    await api.post(`/exam-attempts/${attemptId}/submit`, { time_spent_seconds: timeSpentSeconds });
  },

  getReview: async (attemptId: string): Promise<PracticeReview> => {
    const response = await api.get(`/exam-attempts/${attemptId}/review`);
    return response.data;
  },

  getAttempt: async (attemptId: string): Promise<AttemptState> => {
    const response = await api.get(`/exam-attempts/${attemptId}`);
    return response.data;
  },

  getResult: async (attemptId: string): Promise<PracticeResult> => {
    const response = await api.get(`/exam-attempts/${attemptId}/result`);
    return response.data;
  },


  getTestHistory: async (testId: string): Promise<TestHistoryItem[]> => {
    const response = await api.get(`/exam-tests/${testId}/history`);
    return response.data;
  },

  deleteAttemptHistory: async (attemptId: string): Promise<void> => {
    await api.delete(`/exam-attempts/${attemptId}`);
  },
};
