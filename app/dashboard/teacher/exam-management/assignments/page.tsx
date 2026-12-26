"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Eye,
  Edit,
  Trash2,
  Download,
  Upload,
  MoreHorizontal,
  Clock,
  HelpCircle,
} from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { useConfirm } from "@/components/ui/confirm-dialog";

type ExamAssignment = {
  id: string;
  title: string;
  description: string;
  durationMinutes: number;
  totalQuestions: number;
  createdAt: string;
  status: string;
};

function unwrapList(data: unknown): Record<string, unknown>[] {
  const items = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as { data?: unknown; items?: unknown }).data ??
        (data as { items?: unknown }).items)
      : [];

  return Array.isArray(items) ? (items as Record<string, unknown>[]) : [];
}

function normalizeAssignment(raw: Record<string, unknown>): ExamAssignment {
  const id = raw.id ?? raw.assignment_id ?? raw.assignmentId ?? "";
  const duration =
    raw.durationMinutes ?? raw.duration_minutes ?? raw.duration ?? raw.time_limit ?? 0;
  const totalQuestions =
    raw.totalQuestions ?? raw.total_questions ?? raw.question_count ?? raw.questionsCount ?? 0;

  return {
    id: String(id),
    title: String(raw.title ?? raw.name ?? "Untitled assignment"),
    description: String(raw.description ?? ""),
    durationMinutes: Number(duration),
    totalQuestions: Number(totalQuestions),
    createdAt: String(raw.createdAt ?? raw.created_at ?? ""),
    status: String(raw.status ?? (raw.deleted_at ? "Archived" : "Active")),
  };
}

/** Creates an exam, or edits `assignment` when given. Mount it to open it. */
function AssignmentDialog({
  assignment,
  onClose,
  onSaved,
}: {
  assignment?: ExamAssignment;
  onClose: () => void;
  onSaved: (assignment: ExamAssignment) => void;
}) {
  const [title, setTitle] = useState(assignment?.title ?? "");
  const [description, setDescription] = useState(assignment?.description ?? "");
  const [durationMinutes, setDurationMinutes] = useState(
    String(assignment ? assignment.durationMinutes || "" : 120)
  );
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearError = (field: string) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = "Vui lòng nhập tiêu đề đề thi.";
    const durationValue = Number(durationMinutes);
    if (!durationMinutes.trim() || !Number.isFinite(durationValue) || durationValue <= 0) {
      nextErrors.durationMinutes = "Thời gian làm bài phải lớn hơn 0 phút.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        duration_minutes: durationValue,
      };
      const values = {
        title: payload.title,
        description: payload.description,
        durationMinutes: durationValue,
      };
      if (assignment) {
        await api.put(`/teacher/exam-assignments/${assignment.id}`, payload);
        onSaved({ ...assignment, ...values });
        notify.success("Cập nhật đề thi thành công.");
      } else {
        const { data } = await api.post("/teacher/exam-assignments", payload);
        onSaved({ ...normalizeAssignment(data), ...values });
        notify.success("Tạo đề thi thành công.");
      }
      onClose();
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      const mapped: Record<string, string> = {};
      if (fieldErrors.title) mapped.title = fieldErrors.title;
      if (fieldErrors.description) mapped.description = fieldErrors.description;
      const durationError =
        fieldErrors.durationMinutes ??
        fieldErrors.duration_minutes ??
        fieldErrors.duration;
      if (durationError) mapped.durationMinutes = durationError;
      if (Object.keys(mapped).length > 0) {
        setErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(error, "Không thể lưu đề thi. Vui lòng thử lại.")
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {assignment ? "Sửa đề thi" : "Tạo đề thi"}
          </DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            {assignment
              ? "Để sửa câu hỏi, hãy bấm Quản lý ở thẻ đề thi."
              : "Tạo một đề thi mới. Bạn có thể thêm câu hỏi sau khi tạo."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="title" className="font-medium text-gray-700">Tiêu đề</Label>
            <Input
              id="title"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                clearError("title");
              }}
              required
              aria-invalid={!!errors.title}
              placeholder="e.g. ETS 2024 Test 1"
              className={`rounded-xl focus-visible:ring-[#2B59FF] ${errors.title ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="font-medium text-gray-700">Mô tả</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                clearError("description");
              }}
              aria-invalid={!!errors.description}
              placeholder="Mô tả ngắn về đề thi"
              rows={3}
              className={`rounded-xl focus-visible:ring-[#2B59FF] resize-none ${errors.description ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.description && <p className="text-xs text-red-600">{errors.description}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="duration" className="font-medium text-gray-700">Thời gian (phút)</Label>
            <Input
              id="duration"
              type="number"
              min="1"
              value={durationMinutes}
              onChange={(event) => {
                setDurationMinutes(event.target.value);
                clearError("durationMinutes");
              }}
              required
              aria-invalid={!!errors.durationMinutes}
              placeholder="120"
              className={`rounded-xl focus-visible:ring-[#2B59FF] ${errors.durationMinutes ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.durationMinutes && <p className="text-xs text-red-600">{errors.durationMinutes}</p>}
          </div>
          <DialogFooter className="mt-6 gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
              Hủy
            </Button>
            <Button type="submit" disabled={submitting} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
              {submitting ? "Đang lưu..." : assignment ? "Lưu thay đổi" : "Tạo đề thi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ImportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Import Excel</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Tải lên file Excel hoặc CSV. Hỗ trợ import câu hỏi, đáp án, giải thích,
            hình ảnh, và âm thanh.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="border-2 border-dashed border-blue-100 bg-blue-50/50 rounded-2xl p-10 text-center transition-colors hover:bg-blue-50">
            <div className="mx-auto w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
              <Upload className="h-6 w-6 text-[#2B59FF]" />
            </div>
            <p className="text-sm font-medium text-gray-700 mb-1">
              Nhấn để tải lên hoặc kéo thả vào đây
            </p>
            <p className="text-xs text-[#6B7280]">
              Excel (.xlsx, .xls) hoặc CSV tối đa 10MB
            </p>
          </div>
        </div>
        <DialogFooter className="mt-2 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Hủy
          </Button>
          <Button onClick={() => onOpenChange(false)} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
            Tải lên
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ExamAssignmentsPage() {
  const confirm = useConfirm();
  const [assignments, setAssignments] = useState<ExamAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<ExamAssignment | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const loadAssignments = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");
      const res = await api.get("/teacher/exam-assignments");
      setAssignments(unwrapList(res.data).map(normalizeAssignment));
    } catch (error) {
      console.error("Failed to load exam assignments:", error);
      setLoadError(
        getApiErrorMessage(error, "Không thể tải danh sách đề thi. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  async function deleteAssignment(id: string, title: string) {
    const confirmed = await confirm({
      title: "Xóa đề thi",
      description: `Bạn có chắc chắn muốn xóa "${title}"? Hành động này không thể hoàn tác.`,
      confirmLabel: "Xóa đề thi",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await api.delete(`/teacher/exam-assignments/${id}`);
      setAssignments((items) => items.filter((item) => item.id !== id));
      notify.success("Đã xóa đề thi.");
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể xóa đề thi. Vui lòng thử lại.")
      );
    }
  }

  async function exportAssignment(id: string, title: string) {
    try {
      const res = await api.get(`/teacher/exam-assignments/${id}/export`, {
        responseType: "blob",
      });
      const url = URL.createObjectURL(res.data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `exam-assignment-${id}.xlsx`;
      anchor.click();
      URL.revokeObjectURL(url);
      notify.success(`Đã xuất file đề thi "${title}".`);
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể xuất đề thi. Vui lòng thử lại.")
      );
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 font-medium px-2.5 py-0.5 rounded-full">Active</Badge>;
      case "Draft":
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-0 font-medium px-2.5 py-0.5 rounded-full">Draft</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-600 hover:bg-gray-100 border-0 font-medium px-2.5 py-0.5 rounded-full">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 bg-[#F8F9FB] min-h-full p-2 sm:p-4 md:p-6">
      {/* Header Card */}
      <div className="bg-white rounded-[24px] border border-gray-100 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">Ngân hàng đề thi</h1>
          <p className="text-[#6B7280] text-sm">Quản lý ngân hàng câu hỏi và nội dung đề thi TOEIC.</p>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-[24px] border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Tất cả đề thi</h2>
            <p className="text-[#6B7280] text-sm mt-1">Duyệt và quản lý tất cả các đề thi bạn đã tạo.</p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <Button variant="outline" onClick={() => setImportOpen(true)} className="rounded-[12px] border-gray-200 text-gray-700 hover:bg-gray-50 shadow-sm flex-1 sm:flex-none h-11 px-6">
              <Upload className="mr-2 h-4 w-4" />
              Import Excel
            </Button>
            <Button onClick={() => setCreateOpen(true)} className="rounded-[12px] bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white shadow-sm flex-1 sm:flex-none h-11 px-6">
              + Tạo đề thi
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="rounded-[20px] border border-gray-100 p-6 text-sm text-[#6B7280]">
            Đang tải dữ liệu...
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={loadAssignments}
              className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        ) : assignments.length === 0 ? (
          <div className="rounded-[20px] border border-gray-100 p-6 text-sm text-[#6B7280]">
            Chưa có đề thi nào.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assignments.map((a) => (
            <div key={a.id} className="border border-gray-100 rounded-[20px] p-5 hover:border-blue-100 hover:shadow-sm transition-all bg-white flex flex-col">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-bold text-gray-900 text-lg">{a.title}</h3>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-50 text-gray-400 -mr-2 -mt-1">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 rounded-xl shadow-lg border-gray-100 p-1.5">
                    <DropdownMenuItem asChild className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]">
                      <Link href={`/dashboard/teacher/exam-management/assignments/${a.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        Xem chi tiết
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]"
                      onClick={() => setEditing(a)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Chỉnh sửa
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-100 my-1" />
                    <DropdownMenuItem className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]" onClick={() => exportAssignment(a.id, a.title)}>
                      <Download className="mr-2 h-4 w-4" />
                      Xuất đề
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-100 my-1" />
                    <DropdownMenuItem
                      className="rounded-lg cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700"
                      onClick={() => deleteAssignment(a.id, a.title)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Xóa
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <p className="text-[#6B7280] text-sm mb-4 line-clamp-1">{a.description}</p>
              
              <div className="flex items-center gap-4 text-sm text-[#6B7280] mb-6">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" /> {a.durationMinutes} min
                </div>
                <div className="flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4" /> {a.totalQuestions} qs
                </div>
              </div>

              <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                <Button variant="outline" asChild className="rounded-[10px] text-gray-700 border-gray-200 hover:bg-gray-50 h-9 px-4">
                  <Link href={`/dashboard/teacher/exam-management/assignments/${a.id}`}>Quản lý</Link>
                </Button>
                {getStatusBadge(a.status)}
              </div>
            </div>
            ))}
          </div>
        )}
      </div>

      {createOpen && (
        <AssignmentDialog
          onClose={() => setCreateOpen(false)}
          onSaved={(created) => setAssignments((items) => [created, ...items])}
        />
      )}
      {editing && (
        <AssignmentDialog
          assignment={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) =>
            setAssignments((items) => items.map((item) => (item.id === saved.id ? saved : item)))
          }
        />
      )}
      <ImportDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
}