"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ClipboardCheck, EllipsisVertical, Eye, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import ErrorState from "@/components/dashboard/ErrorState";
import DashboardLayout from "@/components/dashboard/Layout";
import { useConfirm } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { TEACHER_SIDEBAR_ITEMS } from "@/constants/dashboard-nav";
import { getApiErrorMessage, notifyApiError } from "@/lib/api-error";
import { flatQuestions, missingInQuestion, outline } from "@/lib/homework";
import { notify } from "@/lib/notify";
import { assignmentService } from "@/services/assignment.service";
import type { SessionAssignment } from "@/types/assignment.type";
import InfoDialog from "./InfoDialog";
import { assignmentsPath, getAssignmentTypeLabel, isPublished } from "./shared";
import { useSession } from "./useSession";

type Row = SessionAssignment & { total?: number; unfinished?: number };
type Filter = "all" | "draft" | "published";

const menuItem = "gap-3 rounded-lg px-3 py-2.5 text-sm font-medium";

async function withCounts(assignment: SessionAssignment): Promise<Row> {
  try {
    const questions = flatQuestions(outline(await assignmentService.getFull(assignment.id)));
    return {
      ...assignment,
      total: questions.length,
      unfinished: questions.filter((entry) => missingInQuestion(entry).length > 0).length,
    };
  } catch {
    return assignment; // The row still works without its counts.
  }
}

function describe(row: Row) {
  const type = getAssignmentTypeLabel(row.assignment_type);
  if (row.total == null) return type;
  if (row.total === 0) return `${type}, chưa có câu hỏi`;
  return `${type}, ${row.total} câu${row.unfinished ? `. Còn ${row.unfinished} câu chưa xong` : ""}`;
}

export default function AssignmentList({ courseId, sessionId }: { courseId: string; sessionId: string }) {
  const session = useSession(courseId, sessionId);
  const confirm = useConfirm();
  const basePath = assignmentsPath(courseId, sessionId);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<Row | null>(null);

  const load = useCallback(
    () =>
      assignmentService
        .listBySession(sessionId)
        .then((list) => Promise.all(list.map(withCounts)))
        .then((list) => {
          setRows(list);
          setError("");
        })
        .catch((err) => setError(getApiErrorMessage(err, "Không tải được bài tập của buổi học."))),
    [sessionId]
  );
  useEffect(() => {
    void load();
  }, [load]);

  const remove = async (row: Row) => {
    const confirmed = await confirm({
      title: "Xóa bài tập?",
      description: `Xóa “${row.title}” cùng toàn bộ câu hỏi và bài học viên đã làm. Bạn không khôi phục lại được.`,
      confirmLabel: "Xóa bài tập",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await assignmentService.delete(row.id);
      setRows((current) => current?.filter((item) => item.id !== row.id) ?? null);
      notify.success("Đã xóa bài tập.");
    } catch (err) {
      notifyApiError(err, "Chưa xóa được bài tập. Vui lòng thử lại.");
    }
  };

  const published = rows?.filter(isPublished).length ?? 0;
  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: `Tất cả ${rows?.length ?? 0}` },
    { id: "draft", label: `Bản nháp ${(rows?.length ?? 0) - published}` },
    { id: "published", label: `Đã xuất bản ${published}` },
  ];
  const visible = rows?.filter((row) => filter === "all" || isPublished(row) === (filter === "published"));
  const createButton = (
    <Link href={`${basePath}/new`} className="ui-btn ui-btn-primary flex-1 lg:flex-none">
      <Plus className="h-5 w-5" aria-hidden="true" />
      Tạo bài tập
    </Link>
  );

  return (
    <DashboardLayout
      requiredRole="teacher"
      roleLabel="Giáo viên"
      title={`Bài tập của ${session.name}`}
      subtitle={session.subtitle}
      back={{ label: "Quay lại buổi học", href: `/dashboard/teacher/courses/${courseId}` }}
      actions={rows?.length ? createButton : undefined}
      sidebarItems={TEACHER_SIDEBAR_ITEMS}
    >
      {error ? (
        <ErrorState message={error} onRetry={() => void load()} />
      ) : !rows || !visible ? (
        <div role="status" className="space-y-3">
          <span className="sr-only">Đang tải bài tập...</span>
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : rows.length === 0 ? (
        <div className="soft-card flex flex-col items-center px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary-hover">
            <FileText className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-slate-900">Buổi này chưa có bài tập</h2>
          <p className="mb-5 mt-1 max-w-md text-sm text-slate-600">
            Đặt tên, chọn Part rồi nhập câu hỏi. Học viên chỉ thấy bài sau khi bạn xuất bản.
          </p>
          {createButton}
        </div>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Lọc bài tập">
            {filters.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={filter === item.id}
                onClick={() => setFilter(item.id)}
                className={`focus-ring h-10 rounded-lg border px-4 text-sm font-semibold ${
                  filter === item.id
                    ? "border-primary bg-primary-light text-primary-hover"
                    : "border-border bg-white text-slate-600 hover:border-primary"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <ul className="soft-card divide-y divide-border px-4 sm:px-6">
            {visible.length === 0 ? (
              <li className="py-10 text-center text-sm text-slate-600">Không có bài tập nào ở mục này.</li>
            ) : null}
            {visible.map((row) => {
              const live = isPublished(row);
              const Icon = live ? ClipboardCheck : Pencil;
              return (
                <li key={row.id} className="flex flex-wrap items-center gap-x-3.5 gap-y-3 py-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                      live ? "bg-primary-light text-primary-hover" : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link href={`${basePath}/${row.id}`} className="font-semibold text-slate-900 hover:text-primary-hover">
                        {row.title}
                      </Link>
                      <span className={`ui-badge ${live ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                        {live ? "Đã xuất bản" : "Bản nháp"}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{describe(row)}</p>
                  </div>
                  <Link
                    href={`${basePath}/${row.id}`}
                    className={`ui-btn ui-btn-sm order-last w-full sm:order-none sm:w-auto ${live ? "ui-btn-outline" : "ui-btn-primary"}`}
                  >
                    {live ? "Xem và sửa" : "Soạn tiếp"}
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      aria-label={`Thêm thao tác cho ${row.title}`}
                      className="ui-btn ui-btn-ghost ui-btn-icon"
                    >
                      <EllipsisVertical className="h-5 w-5" aria-hidden="true" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52 rounded-2xl p-1.5">
                      <DropdownMenuItem className={`w-full ${menuItem}`} onClick={() => setEditing(row)}>
                        <Pencil className="h-4.5 w-4.5" aria-hidden="true" />
                        Sửa thông tin
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild className={menuItem}>
                        <Link href={`${basePath}/${row.id}?xem-truoc=1`}>
                          <Eye className="h-4.5 w-4.5" aria-hidden="true" />
                          Xem trước
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className={`w-full text-red-700 hover:bg-red-50 focus:bg-red-50 ${menuItem}`}
                        onClick={() => void remove(row)}
                      >
                        <Trash2 className="h-4.5 w-4.5" aria-hidden="true" />
                        Xóa bài tập
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              );
            })}
          </ul>
          {published ? (
            <p className="mt-4 text-sm text-slate-600">
              Xem ai đã nộp, đặt hạn nộp và nhắc học viên ở mục Bài tập trong{" "}
              <Link href="/dashboard/teacher/classes" className="font-semibold text-primary-hover hover:underline">
                trang lớp học
              </Link>
              .
            </p>
          ) : null}
        </>
      )}

      {editing ? (
        <InfoDialog
          assignmentId={editing.id}
          initial={{
            title: editing.title,
            description: editing.description,
            assignmentType: editing.assignment_type ?? "toeic_listening",
          }}
          onClose={() => setEditing(null)}
          onSaved={(form) =>
            setRows(
              (current) =>
                current?.map((row) =>
                  row.id === editing.id
                    ? { ...row, title: form.title, description: form.description, assignment_type: form.assignmentType }
                    : row
                ) ?? null
            )
          }
        />
      ) : null}
    </DashboardLayout>
  );
}
