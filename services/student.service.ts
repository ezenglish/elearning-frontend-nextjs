import api from "@/lib/axios";
import type { AttemptMode } from "@/types/practice";

export interface StudentScheduleItem {
  sessionId: string;
  date: string;
  startTime: string;
  endTime: string;
  courseName: string;
  className: string;
  lessonTitle: string;
  teacherName: string;
  room: string | null;
  meetingUrl: string | null;
  status: string;
  attended: boolean;
}

export interface Streak {
  current: number;
  longest: number;
  studiedToday: boolean;
  /** Monday to Sunday of this week. */
  week: { day: string; studied: boolean }[];
}

export interface StudentOverview {
  resume: {
    attemptId: string;
    mode: AttemptMode;
    skillName: string | null;
    testId: string;
    bookId: string;
    testTitle: string;
    answered: number;
    remainingSeconds: number | null;
  } | null;
  dueTerms: number;
  wrongQuestions: number;
  streak: Streak;
  attendedSessions: number;
  markedSessions: number;
  lastExam: { score: number | null; correct: number | null; submittedAt: string } | null;
  pendingHomework: {
    assignmentId: string;
    title: string;
    lessonTitle: string;
    courseTitle: string;
    /** YYYY-MM-DD, set by the class teacher. */
    dueDate: string | null;
  }[];
}

export interface StudyGoal {
  currentScore: number | null;
  targetScore: number | null;
  /** YYYY-MM-DD */
  examDate: string | null;
  /** 0 on the day of the exam, negative after it. */
  daysLeft: number | null;
  reminders: boolean;
}

/** One of the short tasks of today. Its list stays the same until midnight. */
export interface DailyTask {
  kind: "homework" | "words" | "wrong" | "skill" | "part" | "new_words";
  /** Questions or words. */
  target: number;
  minutes: number;
  done: boolean;
  assignmentId: string | null;
  homeworkTitle: string | null;
  courseTitle: string | null;
  testId: string | null;
  bookId: string | null;
  testTitle: string | null;
  skillId: string | null;
  skillName: string | null;
  partNo: number | null;
}

export type StatsRange = 1 | 7 | 30;

export interface StudyStats {
  seconds: number;
  questions: number;
  words: number;
  activeDays: number;
  days: { day: string; seconds: number; questions: number; words: number }[];
}

export const studentService = {
  /** Null until the student answered or skipped the first questions. */
  getGoal: async (): Promise<StudyGoal | null> => (await api.get("/students/me/goal")).data.goal,

  saveGoal: async (goal: Omit<StudyGoal, "daysLeft">): Promise<StudyGoal> =>
    (await api.put("/students/me/goal", goal)).data.goal,

  getToday: async (): Promise<DailyTask[]> => (await api.get("/students/me/today")).data.tasks,

  getStudyStats: async (days: StatsRange): Promise<StudyStats> =>
    (await api.get("/students/me/study-stats", { params: { days } })).data,

  getOverview: async (): Promise<StudentOverview> => {
    const response = await api.get("/students/me/overview");
    return response.data;
  },

  getSchedule: async (from?: string, to?: string): Promise<StudentScheduleItem[]> => {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;
    const response = await api.get("/students/schedule", { params });
    return response.data;
  },

  getScheduleToday: async (): Promise<StudentScheduleItem[]> => {
    const response = await api.get("/students/schedule/today");
    return response.data;
  },

  getScheduleUpcoming: async (): Promise<StudentScheduleItem[]> => {
    const response = await api.get("/students/schedule/upcoming");
    return response.data;
  },

  getSessionDetail: async (sessionId: string) => {
    const response = await api.get(`/students/sessions/${sessionId}`);
    return response.data;
  },

  getMyCourses: async () => {
    const response = await api.get("/students/me/courses");
    return response.data;
  },

  getMyClasses: async () => {
    const response = await api.get("/students/me/classes");
    return response.data;
  },

  getClassDetail: async (classId: string) => {
    const response = await api.get(`/students/classes/${classId}`);
    return response.data;
  },
};
