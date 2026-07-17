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
  progress?: number;
  attendance?: string;
}

export interface ClassSessionItem {
  sessionId: string;
  classId: string;
  lessonPlanId?: string;
  lessonPlanTitle?: string;
  sessionDate: string;
  startTime: string;
}
