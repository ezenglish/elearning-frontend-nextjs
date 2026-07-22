import axios from "axios";
import {
  AnswerResult,
  Flashcard,
  LearnStartResponse,
  MatchGame,
  StudyHistoryItem,
  StudySet,
  StudySetProgress,
  StudyStatistics,
  TestAnswer,
  TestQuestion,
  TestQuestionType,
  TestResult,
} from "@/types/flashcard";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
const getHeaders = () => {
  const token = localStorage.getItem("access_token");

  return token
    ? {
      Authorization: `Bearer ${token}`,
    }
    : {};
};
export const flashcardService = {
  // --- Study Sets ---

  createStudySet: async (data: { title: string; description?: string; visibility: string }) => {
    const response = await axios.post<{
      study_set_id: string;
      title: string;
      description: string;
      visibility: string;
      total_terms: number;
    }>(`${API_BASE_URL}/study-sets`, data, { headers: getHeaders() });
    return response.data;
  },

  getMyStudySets: async () => {
    const response = await axios.get<StudySet[]>(`${API_BASE_URL}/study-sets/my`, { headers: getHeaders() });
    return response.data;
  },

  getStudySetDetails: async (studySetId: string) => {
    const response = await axios.get<StudySet>(`${API_BASE_URL}/study-sets/my/${studySetId}`, { headers: getHeaders() });
    return response.data;
  },

  updateStudySet: async (studySetId: string, data: Partial<{ title: string; description: string; visibility: string }>) => {
    const response = await axios.put(`${API_BASE_URL}/study-sets/my/${studySetId}`, data, { headers: getHeaders() });
    return response.data;
  },

  deleteStudySet: async (studySetId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/study-sets/my/${studySetId}`, { headers: getHeaders() });
    return response.data;
  },

  // --- Flashcards ---

  addFlashcard: async (studySetId: string, data: Omit<Flashcard, "term_id" | "order_index">) => {
    const response = await axios.post(`${API_BASE_URL}/study-sets/${studySetId}/terms`, data, { headers: getHeaders() });
    return response.data;
  },

  getFlashcards: async (studySetId: string) => {
    const response = await axios.get<Flashcard[]>(`${API_BASE_URL}/study-sets/${studySetId}/terms`, { headers: getHeaders() });
    return response.data;
  },

  getStudyFlashcards: async (studySetId: string) => {
    const response = await axios.get<Flashcard[]>(`${API_BASE_URL}/study-sets/${studySetId}/flashcards`, { headers: getHeaders() });
    return response.data;
  },

  getFlashcardDetails: async (termId: string) => {
    const response = await axios.get<Flashcard>(`${API_BASE_URL}/study-terms/${termId}`, { headers: getHeaders() });
    return response.data;
  },

  updateFlashcard: async (termId: string, data: Partial<Flashcard>) => {
    const response = await axios.put(`${API_BASE_URL}/study-terms/${termId}`, data, { headers: getHeaders() });
    return response.data;
  },

  deleteFlashcard: async (termId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/study-terms/${termId}`, { headers: getHeaders() });
    return response.data;
  },

  importFromExcel: async (studySetId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await axios.post(`${API_BASE_URL}/study-sets/${studySetId}/terms/import`, formData, {
      headers: {
        ...getHeaders(),
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  // --- Student Study Sets ---
  getPublicStudySets: async (keyword?: string, page?: number, limit?: number) => {
    const params = new URLSearchParams();
    if (keyword) params.append('keyword', keyword);
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    const response = await axios.get<StudySet[]>(`${API_BASE_URL}/study-sets?${params.toString()}`, { headers: getHeaders() });
    return response.data;
  },

  getPublicStudySetDetails: async (studySetId: string) => {
    const response = await axios.get<StudySet>(`${API_BASE_URL}/study-sets/${studySetId}`, { headers: getHeaders() });
    return response.data;
  },

  // --- Student Flashcard Interactions ---
  markAsMastered: async (termId: string) => {
    const response = await axios.post(`${API_BASE_URL}/study-terms/${termId}/master`, {}, { headers: getHeaders() });
    return response.data;
  },

  unmarkAsMastered: async (termId: string) => {
    const response = await axios.post(`${API_BASE_URL}/study-terms/${termId}/unmaster`, {}, { headers: getHeaders() });
    return response.data;
  },

  submitFlashcardReview: async (data: { termId: string; confidence: number; responseTime?: number }) => {
    const response = await axios.post(`${API_BASE_URL}/study-progress/review`, {
      ...data,
      mode: "FLASHCARDS"
    }, { headers: getHeaders() });
    return response.data;
  },

  starTerm: async (termId: string) => {
    const response = await axios.post(`${API_BASE_URL}/study-terms/${termId}/star`, {}, { headers: getHeaders() });
    return response.data;
  },

  unstarTerm: async (termId: string) => {
    const response = await axios.delete(`${API_BASE_URL}/study-terms/${termId}/star`, { headers: getHeaders() });
    return response.data;
  },

  // --- Learn Mode ---
  startLearnMode: async (studySetId: string) => {
    const response = await axios.post<LearnStartResponse>(`${API_BASE_URL}/study-sets/${studySetId}/learn/start`, {}, { headers: getHeaders() });
    return response.data;
  },

  submitLearnAnswer: async (studySetId: string, data: { termId: string; answer: string; responseTime?: number }) => {
    const response = await axios.post<AnswerResult>(`${API_BASE_URL}/study-sets/${studySetId}/learn/answer`, data, { headers: getHeaders() });
    return response.data;
  },

  // --- Write Mode ---
  getWriteQuestion: async (studySetId: string) => {
    const response = await axios.get<TestQuestion | Flashcard>(`${API_BASE_URL}/study-sets/${studySetId}/write`, { headers: getHeaders() });
    return response.data;
  },

  submitWriteAnswer: async (studySetId: string, data: { termId: string; answer: string; responseTime?: number }) => {
    const response = await axios.post<AnswerResult>(`${API_BASE_URL}/study-sets/${studySetId}/write`, data, { headers: getHeaders() });
    return response.data;
  },

  // --- Match Mode ---
  getMatchGame: async (studySetId: string) => {
    const response = await axios.get<MatchGame>(`${API_BASE_URL}/study-sets/${studySetId}/match`, { headers: getHeaders() });
    return response.data;
  },

  submitMatch: async (studySetId: string, data: { correctPairs: number; totalPairs: number; time: number; matches?: Array<{ termId: string; isCorrect: boolean; responseTime?: number }> }) => {
    const response = await axios.post<{ score?: number; time?: number }>(`${API_BASE_URL}/study-sets/${studySetId}/match`, data, { headers: getHeaders() });
    return response.data;
  },

  // --- Test Mode ---
  generateTest: async (studySetId: string, data: { questionCount: number; questionTypes: TestQuestionType[] }) => {
    const response = await axios.post<TestQuestion[] | { questions: TestQuestion[] }>(`${API_BASE_URL}/study-sets/${studySetId}/test`, data, { headers: getHeaders() });
    return response.data;
  },

  submitTest: async (studySetId: string, data: { answers: TestAnswer[] }) => {
    const response = await axios.post<TestResult>(`${API_BASE_URL}/study-sets/${studySetId}/test/submit`, data, { headers: getHeaders() });
    return response.data;
  },

  // --- Progress ---
  getStudySetProgress: async (studySetId: string) => {
    const response = await axios.get<StudySetProgress>(`${API_BASE_URL}/study-sets/${studySetId}/progress`, { headers: getHeaders() });
    return response.data;
  },

  getTermProgress: async (studySetId: string) => {
    const response = await axios.get(`${API_BASE_URL}/study-sets/${studySetId}/term-progress`, { headers: getHeaders() });
    return response.data;
  },

  getStudyHistory: async (params?: { date?: string; studySetId?: string; mode?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.date) searchParams.append("date", params.date);
    if (params?.studySetId) searchParams.append("studySetId", params.studySetId);
    if (params?.mode) searchParams.append("mode", params.mode);

    const query = searchParams.toString();
    const response = await axios.get<StudyHistoryItem[]>(`${API_BASE_URL}/study-history${query ? `?${query}` : ""}`, { headers: getHeaders() });
    return response.data;
  },

  getStudyStatistics: async () => {
    const response = await axios.get<StudyStatistics>(`${API_BASE_URL}/study-statistics`, { headers: getHeaders() });
    return response.data;
  }
};
