import axios from "axios";
import { StudySet, Flashcard } from "@/types/flashcard";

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

  createStudySet: async (data: { title: string; description: string; visibility: string }) => {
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
  }
};
