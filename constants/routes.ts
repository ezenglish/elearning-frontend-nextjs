export const STUDENT_ROUTES = {
  PRACTICE_HOME: "/dashboard/student/practice-tests",
  PRACTICE_BOOK: (bookId: string) => `/dashboard/student/practice-tests/${bookId}`,
  PRACTICE_MOCK_INTRO: (bookId: string, testId: string) =>
    `/dashboard/student/practice-tests/${bookId}/${testId}/mock`,
  PRACTICE_MOCK_SESSION: (bookId: string, testId: string, attemptId: string) =>
    `/dashboard/student/practice-tests/${bookId}/${testId}/mock/${attemptId}`,
  PRACTICE_MOCK_RESULT: (bookId: string, testId: string, attemptId: string) =>
    `/dashboard/student/practice-tests/${bookId}/${testId}/result/${attemptId}`,
  PRACTICE_SESSION: (bookId: string, testId: string, attemptId: string) =>
    `/dashboard/student/practice-tests/${bookId}/${testId}/practice/${attemptId}`,
  PRACTICE_REVIEW: (bookId: string, testId: string, attemptId: string) =>
    `/dashboard/student/practice-tests/${bookId}/${testId}/review/${attemptId}`,
} as const;
