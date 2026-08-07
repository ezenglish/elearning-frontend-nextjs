export const STUDENT_ROUTES = {
  PRACTICE_HOME: "/dashboard/student/practice-tests",
  PRACTICE_BOOK: (bookId: string) => `/dashboard/student/practice-tests/${bookId}`,
  PRACTICE_MOCK: (bookId: string, testId: string, attemptId: string) =>
    `/dashboard/student/practice-tests/${bookId}/${testId}/mock?attempt=${attemptId}`,
  PRACTICE_SESSION: (bookId: string, testId: string, attemptId: string) =>
    `/dashboard/student/practice-tests/${bookId}/${testId}/practice?attempt=${attemptId}`,
  PRACTICE_REVIEW: (attemptId: string) =>
    `/dashboard/student/practice-tests/review/${attemptId}`,
} as const;