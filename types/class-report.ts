export type HomeworkStatus = "submitted" | "in_progress" | "not_started";

export interface HomeworkWork {
  status: HomeworkStatus;
  submittedAt: string | null;
  score: number | null;
  bestScore: number | null;
  late: boolean;
  overdue: boolean;
}

export interface HomeworkInfo {
  assignmentId: string;
  title: string;
  lessonTitle: string;
  sessionDate: string | null;
  dueDate: string | null;
  /** False when it was published before any question was added. */
  hasQuestions: boolean;
  /** Can be done, and its lesson has been taught in this class. */
  assigned: boolean;
}

interface StudentRef {
  studentId: string;
  fullName: string;
  email: string;
}

export interface ClassHomeworkItem extends HomeworkInfo {
  totalStudents: number;
  submitted: (StudentRef & HomeworkWork)[];
  missing: (StudentRef & HomeworkWork & { remindedToday: boolean })[];
}

export interface StudentSummary {
  attendedSessions: number;
  markedSessions: number;
  homeworkSubmitted: number;
  homeworkAssigned: number;
  homeworkLate: number;
  homeworkAverage: number | null;
  examCount: number;
  lastExamScore: number | null;
  bestExamScore: number | null;
}

export interface ClassReport {
  className: string;
  courseTitle: string;
  students: (StudentRef & StudentSummary)[];
}

export interface StudentReport extends StudentRef {
  classId: string;
  className: string;
  joinedAt: string | null;
  active: boolean;
  summary: StudentSummary;
  sessions: {
    sessionId: string;
    date: string;
    lessonTitle: string | null;
    attended: boolean;
    comment: string | null;
  }[];
  homework: (HomeworkInfo & HomeworkWork)[];
  exams: {
    attemptId: string;
    testTitle: string;
    submittedAt: string | null;
    score: number;
    listening: number;
    reading: number;
  }[];
}
