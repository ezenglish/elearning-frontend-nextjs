"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Edit,
  Download,
  Upload,
  MoreHorizontal,
  Volume2,
  ImageIcon,
  FileText,
  Clock,
  HelpCircle,
  LayoutList,
  Calendar,
  Eye,
  Trash2,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/dashboard/ErrorState";
import StatusBadge from "@/components/dashboard/StatusBadge";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import api from "@/lib/axios";

// Keeping mock questions for visual layout until questions API is wired up.
const mockQuestions = [
  {
    id: 1,
    part: 1,
    questionNo: 1,
    type: "Photo Description",
    hasImage: true,
    hasAudio: true,
    options: 4,
  },
  {
    id: 2,
    part: 1,
    questionNo: 2,
    type: "Photo Description",
    hasImage: true,
    hasAudio: true,
    options: 4,
  },
  {
    id: 3,
    part: 2,
    questionNo: 7,
    type: "Question-Response",
    hasImage: false,
    hasAudio: true,
    options: 3,
  },
  {
    id: 4,
    part: 5,
    questionNo: 101,
    type: "Incomplete Sentences",
    hasImage: false,
    hasAudio: false,
    options: 4,
  },
  {
    id: 5,
    part: 6,
    questionNo: 131,
    type: "Text Completion",
    hasImage: false,
    hasAudio: false,
    options: 4,
  },
  {
    id: 6,
    part: 7,
    questionNo: 147,
    type: "Reading Comprehension",
    hasImage: false,
    hasAudio: false,
    options: 4,
  },
];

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

function ExportDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-2xl p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Xuất đề thi</DialogTitle>
          <DialogDescription className="text-slate-600">Chọn định dạng tệp muốn xuất.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <Select defaultValue="excel">
            <SelectTrigger className="rounded-xl border-gray-200 focus:ring-primary">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-lg">
              <SelectItem value="excel" className="rounded-lg focus:bg-blue-50 focus:text-primary">Excel (.xlsx)</SelectItem>
              <SelectItem value="csv" className="rounded-lg focus:bg-blue-50 focus:text-primary">CSV (.csv)</SelectItem>
              <SelectItem value="json" className="rounded-lg focus:bg-blue-50 focus:text-primary">JSON (.json)</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>
          <Button onClick={() => onOpenChange(false)}>
            <Download className="mr-2 h-4 w-4" />
            Xuất đề
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

const partColors: Record<number, { bg: string, text: string }> = {
  1: { bg: "bg-blue-100", text: "text-blue-700" },
  2: { bg: "bg-green-100", text: "text-green-700" },
  3: { bg: "bg-yellow-100", text: "text-yellow-700" },
  4: { bg: "bg-primary-light", text: "text-primary" },
  5: { bg: "bg-primary-light", text: "text-primary-hover" },
  6: { bg: "bg-pink-100", text: "text-pink-700" },
  7: { bg: "bg-red-100", text: "text-red-700" },
};

export default function AssignmentDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const confirm = useConfirm();

  const [assignment, setAssignment] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [editOpen, setEditOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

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
          <Button variant="outline" onClick={() => setExportOpen(true)} className="flex-1 sm:flex-none">
            <Download className="mr-2 h-4 w-4" />
            Xuất đề
          </Button>
          <Button variant="outline" className="flex-1 sm:flex-none">
            <Upload className="mr-2 h-4 w-4" />
            Nhập đề
          </Button>
          <Button onClick={() => setEditOpen(true)} className="flex-1 sm:flex-none">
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
                {assignment.totalQuestions || assignment.total_questions || assignment.question_count || 0}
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
                {assignment.totalParts || assignment.total_parts || 0}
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

      {/* Questions Table */}
      <Card className="overflow-hidden">
        <CardHeader className="px-6 py-6 border-b border-gray-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">Câu hỏi</CardTitle>
            <CardDescription className="text-slate-600 text-sm mt-1">
              Đề có {assignment.totalQuestions || assignment.total_questions || assignment.question_count || 0} câu. Bảng dưới là dữ liệu mẫu, chưa phải câu hỏi thật của đề.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="border-b-0 hover:bg-transparent">
                  <TableHead className="w-[100px] font-semibold text-gray-500 pl-6 h-12">Part</TableHead>
                  <TableHead className="w-[100px] font-semibold text-gray-500 h-12">Câu</TableHead>
                  <TableHead className="font-semibold text-gray-500 h-12">Dạng</TableHead>
                  <TableHead className="text-center font-semibold text-gray-500 h-12">Tệp kèm</TableHead>
                  <TableHead className="text-center font-semibold text-gray-500 h-12">Lựa chọn</TableHead>
                  <TableHead className="text-right font-semibold text-gray-500 pr-6 h-12">Thao tác</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockQuestions.map((q) => {
                  const colorConfig = partColors[q.part] || { bg: "bg-gray-100", text: "text-gray-700" };
                  return (
                    <TableRow key={q.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                      <TableCell className="pl-6 py-4">
                        <Badge className={`${colorConfig.bg} ${colorConfig.text} hover:${colorConfig.bg} border-0 font-medium px-2.5 py-0.5 rounded-md`}>
                          Part {q.part}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium text-gray-900 py-4">#{q.questionNo}</TableCell>
                      <TableCell className="text-slate-600 py-4">{q.type}</TableCell>
                      <TableCell className="py-4">
                        <div className="flex justify-center items-center gap-2">
                          {q.hasAudio && (
                            <div className="p-1.5 bg-blue-50 rounded-lg" title="Có âm thanh">
                              <Volume2 className="h-4 w-4 text-primary" />
                            </div>
                          )}
                          {q.hasImage && (
                            <div className="p-1.5 bg-emerald-50 rounded-lg" title="Có hình ảnh">
                              <ImageIcon className="h-4 w-4 text-emerald-700" />
                            </div>
                          )}
                          {!q.hasAudio && !q.hasImage && (
                            <div className="p-1.5 bg-gray-50 rounded-lg" title="Chỉ có chữ">
                              <FileText className="h-4 w-4 text-slate-500" />
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-slate-600 py-4">{q.options}</TableCell>
                      <TableCell className="pr-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Mở thao tác">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-36 rounded-xl shadow-lg border-gray-100 p-1.5">
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-primary">
                              <Eye className="mr-2 h-4 w-4" />
                              Xem
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-primary">
                              <Edit className="mr-2 h-4 w-4" />
                              Sửa
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-gray-100 my-1" />
                            <DropdownMenuItem className="rounded-lg cursor-pointer text-red-700 focus:bg-red-50 focus:text-red-700">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Xóa
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <EditAssignmentDialog open={editOpen} onOpenChange={setEditOpen} assignment={assignment} onSave={handleUpdate} />
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} />
    </div>
  );
}
