import api from "@/lib/axios";
import type { PageMeta } from "@/types/review";

export type BugStatus = "NEW" | "IN_PROGRESS" | "RESOLVED";

export interface BugReportItem {
  id: string;
  title: string;
  status: BugStatus;
  createdAt: string;
  updatedAt: string;
  reporter: { name: string | null; email: string };
  /** The last message is from the centre. */
  answered: boolean;
}

export interface BugReport extends BugReportItem {
  description: string;
  pagePath: string | null;
  /** Only sent to whoever handles reports. */
  userAgent: string | null;
  isOwner: boolean;
  /** Image ids, read with `bugReportService.image`. */
  images: string[];
  messages: {
    id: string;
    content: string;
    fromStaff: boolean;
    author: string | null;
    createdAt: string;
    images: string[];
  }[];
}

export interface BugReportPage {
  data: BugReportItem[];
  meta: PageMeta;
  counts: Record<BugStatus, number>;
}

function toForm(fields: Record<string, string | undefined>, images: File[]): FormData {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) if (value !== undefined) form.append(name, value);
  images.forEach((image) => form.append("images", image));
  return form;
}

export const bugReportService = {
  create: async (
    payload: { title: string; description: string; pagePath?: string },
    images: File[],
  ): Promise<{ id: string }> => (await api.post("/bug-reports", toForm(payload, images))).data,
  mine: async (page: number): Promise<BugReportPage> =>
    (await api.get("/bug-reports/mine", { params: { page } })).data,
  list: async (params: { page: number; status?: BugStatus; search?: string }): Promise<BugReportPage> =>
    (await api.get("/bug-reports", { params })).data,
  get: async (id: string): Promise<BugReport> => (await api.get(`/bug-reports/${id}`)).data,
  image: async (id: string, imageId: string): Promise<Blob> =>
    (await api.get(`/bug-reports/${id}/images/${imageId}`, { responseType: "blob" })).data,
  reply: async (id: string, content: string, images: File[]): Promise<BugReport> =>
    (await api.post(`/bug-reports/${id}/messages`, toForm({ content }, images))).data,
  setStatus: async (id: string, status: BugStatus): Promise<BugReport> =>
    (await api.patch(`/bug-reports/${id}/status`, { status })).data,
};
