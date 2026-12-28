import api from "@/lib/axios";

export type NotificationType =
  | "SCHEDULE_CHANGED"
  | "SESSION_CANCELLED"
  | "ASSIGNMENT_NEW"
  | "ASSIGNMENT_UPDATED"
  | "ASSIGNMENT_REMINDER"
  | "CENTER"
  | "STUDY_REMINDER"
  | "BUG_REPORT";

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  classId: string | null;
  sessionId: string | null;
  assignmentId: string | null;
  reportId: string | null;
  createdAt: string;
  read: boolean;
}

export interface NotificationPage {
  data: AppNotification[];
  meta: { page: number; limit: number; total: number; totalPages: number; unread: number };
}

export type BroadcastAudience = "all" | "student" | "teacher";

export const notificationService = {
  list: async (page: number, limit: number): Promise<NotificationPage> =>
    (await api.get("/notifications", { params: { page, limit } })).data,
  markRead: async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
  },
  markAllRead: async () => {
    await api.patch("/notifications/read-all");
  },
  broadcast: async (payload: {
    title: string;
    message: string;
    audience: BroadcastAudience;
  }): Promise<{ recipients: number }> =>
    (await api.post("/notifications/broadcast", payload)).data,
};
