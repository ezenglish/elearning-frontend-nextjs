"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import ExamFormDialog from "@/components/teacher/exam/ExamFormDialog";
import ExamFrame from "@/components/teacher/exam/ExamFrame";
import { ExamQuestions } from "@/components/teacher/exam/ExamQuestions";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { getApiErrorMessage } from "@/lib/api-error";
import api from "@/lib/axios";
import { notify } from "@/lib/notify";

type ExamDetail = {
  title: string;
  description?: string | null;
  duration_minutes?: number | null;
  created_at?: string | null;
  assignment_parts?: { question_groups?: { assignment_questions?: unknown[] }[] }[];
};

const LIST = "/dashboard/teacher/exam-management/assignments";

export default function ExamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const confirm = useConfirm();
  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [editing, setEditing] = useState(false);

  const load = useCallback(
    () =>
      api
        .get(`/teacher/exam-assignments/${id}`)
        .then(({ data }) => {
          setExam(data?.data ?? data);
          setLoadError("");
        })
        .catch((error) =>
          setLoadError(getApiErrorMessage(error, "Không thể tải đề thi. Vui lòng thử lại."))
        ),
    [id]
  );
  useEffect(() => {
    void load();
  }, [load]);

  async function remove() {
    const confirmed = await confirm({
      title: "Xóa đề thi?",
      description: `Bạn sẽ xóa “${exam?.title}”. Thao tác này không thể hoàn tác.`,
      confirmLabel: "Xóa đề thi",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await api.delete(`/teacher/exam-assignments/${id}`);
      notify.success("Đã xóa đề thi.");
      router.push(LIST);
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể xóa đề thi. Vui lòng thử lại."));
    }
  }

  const parts = exam?.assignment_parts ?? [];
  const questionCount = parts
    .flatMap((part) => part.question_groups ?? [])
    .reduce((sum, group) => sum + (group.assignment_questions?.length ?? 0), 0);

  return (
    <ExamFrame
      title={exam?.title ?? "Chi tiết đề thi"}
      subtitle={exam?.description ?? undefined}
      back={{ label: "Về ngân hàng đề thi", href: LIST }}
      actions={
        exam ? (
          <>
            <Button variant="ghost" className="text-red-700" onClick={remove}>
              <Trash2 className="h-5 w-5" aria-hidden="true" />
              Xóa
            </Button>
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil className="h-5 w-5" aria-hidden="true" />
              Sửa
            </Button>
          </>
        ) : null
      }
    >
      {loadError ? (
        <ErrorState message={loadError} onRetry={load} />
      ) : !exam ? (
        <div role="status" className="space-y-6">
          <span className="sr-only">Đang tải đề thi...</span>
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          <dl className="soft-card grid grid-cols-2 gap-5 p-6 md:grid-cols-4">
            {[
              ["Thời gian", `${exam.duration_minutes ?? 0} phút`],
              ["Số câu hỏi", questionCount],
              ["Số Part", parts.length],
              ["Ngày tạo", exam.created_at ? new Date(exam.created_at).toLocaleDateString("vi-VN") : "Chưa rõ"],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-slate-600">{label}</dt>
                <dd className="mt-1 text-lg font-bold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
          <ExamQuestions assignmentId={id} title={exam.title} />
        </div>
      )}

      {editing && exam && (
        <ExamFormDialog
          exam={{
            id,
            title: exam.title,
            description: exam.description ?? "",
            durationMinutes: exam.duration_minutes ?? 0,
          }}
          onClose={() => setEditing(false)}
          onSaved={({ durationMinutes, ...values }) =>
            setExam({ ...exam, ...values, duration_minutes: durationMinutes })
          }
        />
      )}
    </ExamFrame>
  );
}
