import api from "@/lib/axios";
import { TestMetaResponse, FullTestResponse, PartResponse } from "@/types/exam-test";

export const examTestApi = {
  getTestMeta: async (testId: string): Promise<TestMetaResponse> => {
    const response = await api.get(`/exam-tests/${testId}/meta`);
    return response.data;
  },

  getFullTestExamMode: async (testId: string): Promise<FullTestResponse> => {
    const response = await api.get(`/exam-tests/${testId}/full?mode=exam`);
    return response.data;
  },

  getFullTestPracticeMode: async (testId: string): Promise<FullTestResponse> => {
    const response = await api.get(`/exam-tests/${testId}/full?mode=practice`);
    return response.data;
  },

  getFullTestReviewMode: async (testId: string, attemptId: string): Promise<FullTestResponse> => {
    const response = await api.get(`/exam-tests/${testId}/full?mode=review&attemptId=${attemptId}`);
    return response.data;
  },

  getPartExamMode: async (testId: string, partNo: number): Promise<PartResponse> => {
    const response = await api.get(`/exam-tests/${testId}/parts/${partNo}?mode=exam`);
    return response.data;
  }
};