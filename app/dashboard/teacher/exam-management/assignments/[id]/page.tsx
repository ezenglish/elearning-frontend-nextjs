"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { Card, CardContent } from "@/components/ui/card";
import { ExamQuestions } from "@/components/teacher/exam/ExamQuestions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Calendar, Clock, Edit, HelpCircle, LayoutList, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/dashboard/ErrorState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import api from "@/lib/axios";

function EditAssignmentDialog({
  open,
  onOpenChange,
  assignment,
  onSave,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  assignment: Record<string, any>;
  onSave: (data: { title: string; description: string; durationMinutes: number }) => void;
}) {
  const [title, setTitle] = useState(assignment.title || "");
  const [description, setDescription] = useState(assignment.description || "");
  const [durationMinutes, setDurationMinutes] = useState(assignment.durationMinutes || assignment.duration_minutes || assignment.duration || 120);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-2xl p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Sửa đề thi</DialogTitle>
          <DialogDescription className="text-slate-600">Cập nhật thông tin đề thi.</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="title" className="font-medium text-gray-700">Tiêu đề</Label>
            <Input id="title" value={title} onChange={e => setTitle(e.target.value)} className="rounded-xl border-gray-200 focus-visible:ring-primary" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="font-medium text-gray-700">Mô tả</Label>
            <Textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className="rounded-xl border-gray-200 focus-visible:ring-primary resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="duration" className="font-medium text-gray-700">Thời gian (phút)</Label>
            <Input
              id="duration"
              type="number"
              value={durationMinutes}
              onChange={e => setDurationMinutes(e.target.value)}
              className="rounded-xl border-gray-200 focus-visible:ring-primary"
            />
          </div>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button onClick={() => onSave({ title, description, durationMinutes: Number(durationMinutes) })}>Lưu thay đổi</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function AssignmentDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const confirm = useConfirm();

  const [assignment, setAssignment] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    api
      .get(`/teacher/exam-assignments/${id}`)
      .then((res: Record<string, any>) => {
        if (!cancelled) {
          setAssignment((res.data as Record<string, any>)?.data ?? res.data);
          setLoadError("");
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        console.error(err);
        if (!cancelled) {
          setLoadError(
            getApiErrorMessage(err, "Không thể tải thông tin đề kiểm tra. Vui lòng thử lại.")
          );
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <div role="status" className="space-y-4">
        <span className="sr-only">Đang tải đề thi...</span>
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>;
  }

  if (!assignment) {
    return (
      <ErrorState
        message={loadError || "Không tìm thấy bài kiểm tra."}
        onRetry={() => window.location.reload()}
      />
    );
  }

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: "Xóa bài kiểm tra?",
      description:
        "Bạn có chắc chắn muốn xóa bài kiểm tra này? Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa bài kiểm tra",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await api.delete(`/teacher/exam-assignments/${id}`);
      notify.success("Đã xóa bài kiểm tra.");
      router.push("/dashboard/teacher/exam-management/assignments");
    } catch (error) {
      console.error(error);
      notify.error(
        getApiErrorMessage(error, "Không thể xóa bài kiểm tra. Vui lòng thử lại.")
      );
    }
  };

  const handleUpdate = async (data: { title: string; description: string; durationMinutes: number }) => {
    try {
      await api.put(`/teacher/exam-assignments/${id}`, data);
      setAssignment((prev: Record<string, any> | null) => prev ? { ...prev, ...data } : null);
      setEditOpen(false);
      notify.success("Cập nhật bài kiểm tra thành công.");
    } catch (err: unknown) {
      console.error(err);
      notify.error(
        getApiErrorMessage(err, "Không thể cập nhật bài kiểm tra. Vui lòng thử lại.")
      );
    }
  };

  const parts: { question_groups?: { assignment_questions?: unknown[] }[] }[] = assignment.assignment_parts ?? [];
  const questionCount = parts
    .flatMap((part) => part.question_groups ?? [])
    .reduce((sum, group) => sum + (group.assignment_questions?.length ?? 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="h-10 w-10 shrink-0">
          <Link href="/dashboard/teacher/exam-management/assignments" aria-label="Về ngân hàng đề thi">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900">
              {assignment.title}
            </h2>
            {assignment.status ? <StatusBadge status={assignment.status} /> : null}
          </div>
          <p className="text-slate-600 text-sm sm:text-base">{assignment.description}</p>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <Button variant="outline" onClick={() => setEditOpen(true)} className="flex-1 sm:flex-none">
            <Edit className="mr-2 h-4 w-4" />
            Sửa
          </Button>
          <Button onClick={handleDelete} variant="destructive" className="flex-1 sm:flex-none">
            <Trash2 className="mr-2 h-4 w-4" />
            Xóa
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="overflow-hidden">
          <CardContent className="p-4 pt-4 sm:p-5 sm:pt-5 flex items-center gap-3">
            <div className="p-2.5 bg-blue-50 rounded-2xl">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Thời gian</p>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-2xl font-bold text-gray-900">{assignment.durationMinutes || assignment.duration_minutes || assignment.duration || 0}</span>
                <span className="text-sm font-medium text-gray-500">phút</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 pt-4 sm:p-5 sm:pt-5 flex items-center gap-3">
            <div className="p-2.5 bg-primary-light rounded-2xl">
              <HelpCircle className="h-6 w-6 text-primary-hover" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Số câu hỏi</p>
              <div className="text-2xl font-bold text-gray-900 mt-0.5">
                {questionCount}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 pt-4 sm:p-5 sm:pt-5 flex items-center gap-3">
            <div className="p-2.5 bg-primary-light rounded-2xl">
              <LayoutList className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Số part</p>
              <div className="text-2xl font-bold text-gray-900 mt-0.5">
                {parts.length}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 pt-4 sm:p-5 sm:pt-5 flex items-center gap-3">
            <div className="p-2.5 bg-primary-light rounded-2xl">
              <Calendar className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-600">Ngày tạo</p>
              <div className="text-sm font-bold text-gray-900 mt-1 truncate">
                {assignment.createdAt || assignment.created_at ? new Date(assignment.createdAt || assignment.created_at).toLocaleDateString("vi-VN") : ""}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <ExamQuestions assignmentId={id} title={assignment.title} />

      <EditAssignmentDialog open={editOpen} onOpenChange={setEditOpen} assignment={assignment} onSave={handleUpdate} />
    </div>
  );
}
