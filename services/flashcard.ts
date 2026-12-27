import api from "@/lib/axios";
import {
  AnswerResult,
  DueTerm,
  Flashcard,
  LearnStartResponse,
  MatchGame,
  StudyHistoryItem,
  StudySet,
  StudySetProgress,
  StudyStatistics,
  TermWithProgress,
  TestAnswer,
  TestQuestion,
  TestQuestionType,
  TestResult,
} from "@/types/flashcard";

export const flashcardService = {
  // --- Study Sets ---

  createStudySet: async (data: { title: string; description?: string; visibility: string }) => {
    const response = await api.post<{
      study_set_id: string;
      title: string;
      description: string;
      visibility: string;
      total_terms: number;
    }>(`/study-sets`, data);
    return response.data;
  },

  /** A copy with the same words. */
  duplicateStudySet: async (studySetId: string, title: string) => {
    const response = await api.post<StudySet>(`/study-sets/my/${studySetId}/duplicate`, { title });
    return response.data;
  },

  getMyStudySets: async () => {
    const response = await api.get<StudySet[]>(`/study-sets/my`);
    return response.data;
  },

  getStudySetDetails: async (studySetId: string) => {
    const response = await api.get<StudySet>(`/study-sets/my/${studySetId}`);
    return response.data;
  },

  updateStudySet: async (studySetId: string, data: Partial<{ title: string; description: string; visibility: string }>) => {
    const response = await api.put(`/study-sets/my/${studySetId}`, data);
    return response.data;
  },

  deleteStudySet: async (studySetId: string) => {
    const response = await api.delete(`/study-sets/my/${studySetId}`);
    return response.data;
  },

  // --- Flashcards ---

  addFlashcard: async (studySetId: string, data: Omit<Flashcard, "term_id" | "order_index">) => {
    const response = await api.post(`/study-sets/${studySetId}/terms`, data);
    return response.data;
  },

  getFlashcards: async (studySetId: string) => {
    const response = await api.get<Flashcard[]>(`/study-sets/${studySetId}/terms`);
    return response.data;
  },

  reorderFlashcards: async (studySetId: string, termIds: string[]) => {
    await api.put(`/study-sets/${studySetId}/terms/order`, { termIds });
  },

  getStudyFlashcards: async (studySetId: string) => {
    const response = await api.get<Flashcard[]>(`/study-sets/${studySetId}/flashcards`);
    return response.data;
  },

  getFlashcardDetails: async (termId: string) => {
    const response = await api.get<Flashcard>(`/study-terms/${termId}`);
    return response.data;
  },

  updateFlashcard: async (termId: string, data: Partial<Flashcard>) => {
    const response = await api.put(`/study-terms/${termId}`, data);
    return response.data;
  },

  deleteFlashcard: async (termId: string) => {
    const response = await api.delete(`/study-terms/${termId}`);
    return response.data;
  },

  importFromExcel: async (studySetId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await api.post(`/study-sets/${studySetId}/terms/import`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 120_000, // the server generates audio for every imported word
    });
    return response.data;
  },

  // --- Student Study Sets ---
  getPublicStudySets: async (keyword?: string, page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    const response = await api.get<StudySet[]>(`/study-sets?${params.toString()}`);
    return response.data;
  },

  getPublicStudySetDetails: async (studySetId: string) => {
    const response = await api.get<StudySet>(`/study-sets/${studySetId}`);
    return response.data;
  },

  // --- Student Flashcard Interactions ---
  markAsMastered: async (termId: string) => {
    const response = await api.post(`/study-terms/${termId}/master`, {});
    return response.data;
  },

  unmarkAsMastered: async (termId: string) => {
    const response = await api.delete(`/study-terms/${termId}/master`);
    return response.data;
  },

  submitFlashcardReview: async (data: { termId: string; confidence: number; responseTime?: number }) => {
    const response = await api.post(`/study-progress/review`, {
      ...data,
      mode: "FLASHCARDS"
    });
    return response.data;
  },

  /** Words of every study set whose review date has come, most overdue first. */
  getDueTerms: async (limit = 20) => {
    const response = await api.get<{ total: number; terms: DueTerm[] }>("/study-progress/due", { params: { limit } });
    return response.data;
  },

  starTerm: async (termId: string) => {
    const response = await api.post(`/study-terms/${termId}/star`, {});
    return response.data;
  },

  unstarTerm: async (termId: string) => {
    const response = await api.delete(`/study-terms/${termId}/star`);
    return response.data;
  },

  // --- Learn Mode ---
  startLearnMode: async (studySetId: string) => {
    const response = await api.post<LearnStartResponse>(`/study-sets/${studySetId}/learn/start`, {});
    return response.data;
  },

  submitLearnAnswer: async (studySetId: string, data: { termId: string; answer: string; responseTime?: number }) => {
    const response = await api.post<AnswerResult>(`/study-sets/${studySetId}/learn/answer`, data);
    return response.data;
  },

  // --- Write Mode ---
  getWriteQuestion: async (studySetId: string) => {
    const response = await api.get<TestQuestion | Flashcard>(`/study-sets/${studySetId}/write`);
    return response.data;
  },

  submitWriteAnswer: async (studySetId: string, data: { termId: string; answer: string; responseTime?: number }) => {
    const response = await api.post<AnswerResult>(`/study-sets/${studySetId}/write`, data);
    return response.data;
  },

  // --- Match Mode ---
  getMatchGame: async (studySetId: string) => {
    const response = await api.get<MatchGame>(`/study-sets/${studySetId}/match`);
    return response.data;
  },

  submitMatch: async (studySetId: string, data: { correctPairs: number; totalPairs: number; time: number; matches?: Array<{ termId: string; isCorrect: boolean; responseTime?: number }> }) => {
    const response = await api.post<{ score?: number; time?: number }>(`/study-sets/${studySetId}/match`, data);
    return response.data;
  },

  // --- Test Mode ---
  generateTest: async (studySetId: string, data: { questionCount: number; questionTypes: TestQuestionType[] }) => {
    const response = await api.post<TestQuestion[] | { questions: TestQuestion[] }>(`/study-sets/${studySetId}/test`, data);
    return response.data;
  },

  submitTest: async (studySetId: string, data: { answers: TestAnswer[] }) => {
    const response = await api.post<TestResult>(`/study-sets/${studySetId}/test/submit`, data);
    return response.data;
  },

  // --- Progress ---
  getStudySetProgress: async (studySetId: string) => {
    const response = await api.get<{ progress: StudySetProgress }>(`/study-sets/${studySetId}/progress`);
    return response.data.progress;
  },

  getTermProgress: async (studySetId: string) => {
    const response = await api.get<{ terms: TermWithProgress[] }>(`/study-sets/${studySetId}/term-progress`);
    return response.data.terms;
  },

  getStudyHistory: async (studySetId: string) => {
    const response = await api.get<{ history: StudyHistoryItem[] }>("/study-history", { params: { studySetId } });
    return response.data.history;
  },

  getStudyStatistics: async () => {
    const response = await api.get<{ statistics: StudyStatistics }>(`/study-statistics`);
    return response.data.statistics;
  }
};
