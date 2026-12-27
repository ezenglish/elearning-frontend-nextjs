"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CircleHelp, Clock, Download, Pencil, Plus, Trash2 } from "lucide-react";
import DataState from "@/components/dashboard/DataState";
import ErrorState from "@/components/dashboard/ErrorState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import ExamFormDialog, { type ExamValues } from "@/components/teacher/exam/ExamFormDialog";
import ExamFrame from "@/components/teacher/exam/ExamFrame";
import MoreMenu from "@/components/teacher/exam/MoreMenu";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { getApiErrorMessage } from "@/lib/api-error";
import api from "@/lib/axios";
import { notify } from "@/lib/notify";

type Exam = ExamValues & { id: string; totalQuestions: number; status: string };

function toExam(raw: Record<string, unknown>): Exam {
  return {
    id: String(raw.id ?? raw.assignment_id ?? ""),
    title: String(raw.title ?? "Đề chưa có tên"),
    description: String(raw.description ?? ""),
    durationMinutes: Number(raw.durationMinutes ?? raw.duration_minutes ?? 0),
    totalQuestions: Number(raw.totalQuestions ?? raw.total_questions ?? raw.question_count ?? 0),
    status: String(raw.status ?? (raw.deleted_at ? "Archived" : "Active")),
  };
}

export default function ExamAssignmentsPage() {
  const confirm = useConfirm();
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Exam | null>(null);

  const load = useCallback(
    () =>
      api
        .get("/teacher/exam-assignments")
        .then(({ data }) => {
          const list = Array.isArray(data) ? data : (data?.data ?? data?.items ?? []);
          setExams(list.map(toExam));
          setLoadError("");
        })
        .catch((error) =>
          setLoadError(getApiErrorMessage(error, "Không thể tải danh sách đề thi. Vui lòng thử lại."))
        )
        .finally(() => setLoading(false)),
    []
  );
  useEffect(() => {
    void load();
  }, [load]);

  async function remove(exam: Exam) {
    const confirmed = await confirm({
      title: "Xóa đề thi?",
      description: `Bạn sẽ xóa “${exam.title}”. Thao tác này không thể hoàn tác.`,
      confirmLabel: "Xóa đề thi",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await api.delete(`/teacher/exam-assignments/${exam.id}`);
      setExams((items) => items.filter((item) => item.id !== exam.id));
      notify.success("Đã xóa đề thi.");
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể xóa đề thi. Vui lòng thử lại."));
    }
  }

  async function exportExam(exam: Exam) {
    try {
      const { data } = await api.get(`/teacher/exam-assignments/${exam.id}/export`, { responseType: "blob" });
      const url = URL.createObjectURL(data);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `exam-assignment-${exam.id}.xlsx`;
      anchor.click();
      URL.revokeObjectURL(url);
      notify.success(`Đã xuất đề thi “${exam.title}”.`);
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể xuất đề thi. Vui lòng thử lại."));
    }
  }

  return (
    <ExamFrame
      title="Ngân hàng đề thi"
      subtitle="Câu hỏi và nội dung của từng đề TOEIC."
      actions={
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Tạo đề thi
        </Button>
      }
    >
      {loadError ? (
        <ErrorState message={loadError} onRetry={load} />
      ) : exams.length === 0 ? (
        <div className="soft-card p-6">
          <DataState
            loading={loading}
            error=""
            empty="Chưa có đề thi nào"
            hint="Tạo đề thi, hoặc nhập cả đề từ file ZIP trong một bộ đề."
            action={{ label: "Mở bộ đề thi", href: "/dashboard/teacher/exam-management/books" }}
          />
        </div>
      ) : (
        <ul className="grid gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {exams.map((exam) => (
            <li key={exam.id} className="soft-card flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 break-words text-lg font-bold text-slate-900">{exam.title}</h2>
                <div className="-mr-2 -mt-1.5 shrink-0">
                  <MoreMenu label={exam.title}>
                    <DropdownMenuItem onClick={() => setEditing(exam)}>
                      <Pencil className="h-5 w-5" aria-hidden="true" />
                      Sửa thông tin
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => exportExam(exam)}>
                      <Download className="h-5 w-5" aria-hidden="true" />
                      Xuất ra Excel
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-700" onClick={() => remove(exam)}>
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                      Xóa
                    </DropdownMenuItem>
                  </MoreMenu>
                </div>
              </div>
              {exam.description ? (
                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{exam.description}</p>
              ) : null}
              <div className="mb-5 mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <Clock className="h-[18px] w-[18px]" aria-hidden="true" />
                  {exam.durationMinutes} phút
                </span>
                <span className="flex items-center gap-2">
                  <CircleHelp className="h-[18px] w-[18px]" aria-hidden="true" />
                  {exam.totalQuestions} câu
                </span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-3">
                {exam.status === "Active" ? (
                  <span className="ui-badge bg-emerald-50 text-emerald-800">Đang dùng</span>
                ) : (
                  <StatusBadge status={exam.status} />
                )}
                <Link
                  href={`/dashboard/teacher/exam-management/assignments/${exam.id}`}
                  className="ui-btn ui-btn-outline ui-btn-sm"
                >
                  Quản lý
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}

      {creating && (
        <ExamFormDialog
          onClose={() => setCreating(false)}
          onSaved={(values, data) => setExams((items) => [{ ...toExam(data ?? {}), ...values }, ...items])}
        />
      )}
      {editing && (
        <ExamFormDialog
          exam={editing}
          description="Để sửa câu hỏi, bấm Quản lý ở thẻ đề thi."
          onClose={() => setEditing(null)}
          onSaved={(values) =>
            setExams((items) => items.map((item) => (item.id === editing.id ? { ...item, ...values } : item)))
          }
        />
      )}
    </ExamFrame>
  );
}
