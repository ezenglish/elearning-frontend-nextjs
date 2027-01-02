/** Pages without the public header and footer, besides the dashboards. */
export const ACCOUNT_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/profile",
  "/change-password",
];

/** Where a user reports a problem; `from` is the page they were on. */
export const bugReportHref = (from: string | null) =>
  from && !from.startsWith("/dashboard/bug-reports")
    ? `/dashboard/bug-reports?from=${encodeURIComponent(from)}`
    : "/dashboard/bug-reports";

export const TEACHER_ROUTES = {
  CLASS: (classId: string) => `/dashboard/teacher/classes/${classId}`,
  STUDENT: (classId: string, studentId: string) =>
    `/dashboard/teacher/classes/${classId}/students/${studentId}`,
} as const;

export const STUDENT_ROUTES = {
  HOME: "/dashboard/student",
  REVIEW_HOME: "/dashboard/student/review",
  REVIEW_SAVED: "/dashboard/student/review?tab=saved",
  REVIEW_WORDS: "/dashboard/student/review/words",
  FLASHCARDS: "/dashboard/student/flashcards",
  PRACTICE_HISTORY: "/dashboard/student/practice-tests?tab=history",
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
