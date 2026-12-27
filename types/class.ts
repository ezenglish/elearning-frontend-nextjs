export interface ClassItem {
  id: string;
  name: string;
  description?: string;
  teacherId: string;
  courseId: string;
  startDate?: string;
  endDate?: string;
  status: 'active' | 'completed' | 'cancelled' | 'upcoming';
  _count?: {
    students: number;
  };
  course?: {
    name: string;
    level?: string;
  };
}

/** GET /teachers/me/classes */
export interface TeacherClass {
  classId: string;
  className: string;
  status: string;
  course?: string;
  students: number;
  totalSessions?: number;
  completedSessions?: number;
}

/** GET /classes/:id */
export interface ClassDetails {
  className: string;
  course?: string;
  courseId: string;
}

export interface StudentInClass {
  id: string;
  userId: string;
  classId: string;
  joinedAt: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    avatar?: string;
  };
  attendedSessions?: number;
  markedSessions?: number;
}

export type SessionType = 'NORMAL' | 'EXTRA';
export type SessionStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';

export interface ClassSessionItem {
  sessionId: string;
  classId: string;
  lessonPlanId?: string;
  lessonPlanTitle?: string;
  sessionDate: string;
  startTime: string;
  endTime?: string;
  sessionType: SessionType;
  status: SessionStatus;
  room?: string;
  meetingUrl?: string;
  orderIndex: number;
  description?: string;
}

export interface GenerateScheduleParams {
  startDate: string;
  weekdays: number[];
  startTime: string;
  endTime?: string;
  room?: string;
  meetingUrl?: string;
}

export interface CreateExtraSessionParams {
  title?: string;
  description?: string;
  date: string;
  time: string;
  room?: string;
  meetingUrl?: string;
}

export interface RescheduleParams {
  newDate: string;
  newStartTime: string;
  newEndTime?: string;
  reason?: string;
}

export interface ShiftSessionsParams {
  days?: number;
  hours?: number;
}

export interface UpdateSessionParams {
  sessionDate: string;
  startTime?: string;
  endTime?: string;
  room?: string;
  meetingUrl?: string;
}

export interface SessionAttendance {
  sessionId: string;
  recorded: boolean;
  students: {
    studentId: string;
    fullName: string;
    email: string;
    attended: boolean | null;
    comment: string | null;
  }[];
}
