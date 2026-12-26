"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { getApiErrorMessage } from "@/lib/api-error";
import { addNotification } from "@/lib/notifications";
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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import {
  Calculator,
  ArrowLeft,
  Edit,
  Plus,
  MoreHorizontal,
  GripVertical,
  Trash2,
  RefreshCw,
  Globe,
  GlobeLock,
  BookOpen,
  Calendar,
  FileText,
  Clock,
  Upload,
  FileArchive,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import ConversionTableDialog from "@/components/teacher/ConversionTableDialog";

type ExamBook = {
  book_id: string;
  title: string;
  publisher?: string;
  year?: number;
  description?: string;
  is_published: boolean;
};

type ExamAssignment = {
  assignment_id: string;
  title: string;
  total_questions?: number;
};

type ExamTest = {
  test_id: string;
  test_no: number;
  title: string;
  assignment_id: string;
  assignment_title?: string;
  duration_minutes?: number;
  total_questions?: number;
};

// ponytail: unwrap {data:{…}} or plain payload from axios
function unwrap<T>(res: { data: unknown }): T {
  const d = res.data;
  if (d && typeof d === "object" && "data" in d) return (d as { data: T }).data;
  return d as T;
}

/* ── Create Test Dialog ─────────────────────────────── */
function CreateTestDialog({
  open,
  onOpenChange,
  book,
  assignments,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  book: ExamBook | null;
  assignments: ExamAssignment[];
  onCreated: () => void;
}) {
  const [assignmentId, setAssignmentId] = useState("");
  const [testNo, setTestNo] = useState("");
  const [duration, setDuration] = useState("");
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);

  // reset form when dialog opens
  useEffect(() => {
    if (open) {
      setAssignmentId("");
      setTestNo("");
      setDuration("");
      setTitle("");
    }
  }, [open]);

  async function handleCreate() {
    if (!book || !assignmentId) return;
    setSaving(true);
    try {
      await api.post("/teacher/exam-tests", {
        book_id: book.book_id,
        assignment_id: assignmentId,
        test_no: testNo ? Number(testNo) : undefined,
        title: title || undefined,
        duration_minutes: duration ? Number(duration) : undefined,
      });
      onOpenChange(false);
      onCreated();
      notify.success("Đã thêm test mới.");
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể thêm test. Vui lòng thử lại.")
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Thêm Test</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Thêm test mới vào {book?.title ?? "bộ đề này"}. Chọn một đề thi để liên kết.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Liên kết Đề thi</Label>
            <Select value={assignmentId} onValueChange={setAssignmentId}>
              <SelectTrigger className="rounded-xl border-gray-200 focus:ring-[#2B59FF]">
                <SelectValue placeholder="Chọn đề thi..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                {assignments.map((a) => (
                  <SelectItem key={a.assignment_id} value={a.assignment_id} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="font-medium text-gray-700">Số thứ tự Test</Label>
              <Input type="number" placeholder="5" value={testNo} onChange={(e) => setTestNo(e.target.value)} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
            <div className="space-y-2">
              <Label className="font-medium text-gray-700">Thời gian (phút)</Label>
              <Input type="number" placeholder="120" value={duration} onChange={(e) => setDuration(e.target.value)} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Tiêu đề</Label>
            <Input placeholder="e.g. Test 5" value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Hủy
          </Button>
          <Button onClick={handleCreate} disabled={saving || !assignmentId} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
            {saving ? "Đang thêm..." : "Thêm Test"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Edit Book Dialog ───────────────────────────────── */
function EditBookDialog({
  open,
  onOpenChange,
  book,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  book: ExamBook | null;
  onSaved: () => void;
}) {
  const [title, setTitle] = useState("");
  const [publisher, setPublisher] = useState("");
  const [year, setYear] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && book) {
      setTitle(book.title ?? "");
      setPublisher(book.publisher ?? "");
      setYear(book.year?.toString() ?? "");
      setDescription(book.description ?? "");
    }
  }, [open, book]);

  async function handleSave() {
    if (!book) return;
    setSaving(true);
    try {
      await api.put(`/teacher/exam-books/${book.book_id}`, {
        title,
        publisher: publisher || undefined,
        year: year ? Number(year) : undefined,
        description: description || undefined,
      });
      onOpenChange(false);
      onSaved();
      notify.success("Cập nhật bộ đề thành công.");
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể cập nhật bộ đề. Vui lòng thử lại.")
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Sửa bộ đề</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="font-medium text-gray-700">Publisher</Label>
              <Input value={publisher} onChange={(e) => setPublisher(e.target.value)} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
            <div className="space-y-2">
              <Label className="font-medium text-gray-700">Year</Label>
              <Input type="number" value={year} onChange={(e) => setYear(e.target.value)} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Description</Label>
            <Input value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]" />
          </div>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Hủy
          </Button>
          <Button onClick={handleSave} disabled={saving || !title} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
            {saving ? "Đang lưu..." : "Lưu thay đổi"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Change Assignment Dialog ───────────────────────── */
function ChangeAssignmentDialog({
  open,
  onOpenChange,
  testId,
  testTitle,
  currentAssignmentId,
  assignments,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  testId: string;
  testTitle: string;
  currentAssignmentId: string;
  assignments: ExamAssignment[];
  onSaved: () => void;
}) {
  const [assignmentId, setAssignmentId] = useState(currentAssignmentId);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setAssignmentId(currentAssignmentId);
  }, [open, currentAssignmentId]);

  async function handleSave() {
    setSaving(true);
    try {
      await api.patch(`/teacher/exam-tests/${testId}/assignment`, { assignment_id: assignmentId });
      onOpenChange(false);
      onSaved();
      notify.success("Đã thay đổi đề thi cho test.");
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể thay đổi đề thi. Vui lòng thử lại.")
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Thay đổi Đề thi</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Thay đổi đề thi cho &ldquo;{testTitle}&rdquo;.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-2">
            <Label className="font-medium text-gray-700">Đề thi</Label>
            <Select value={assignmentId} onValueChange={setAssignmentId}>
              <SelectTrigger className="rounded-xl border-gray-200 focus:ring-[#2B59FF]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xl border-gray-100 shadow-lg">
                {assignments.map((a) => (
                  <SelectItem key={a.assignment_id} value={a.assignment_id} className="rounded-lg focus:bg-blue-50 focus:text-[#2B59FF]">
                    {a.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter className="mt-6 gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
            Hủy
          </Button>
          <Button onClick={handleSave} disabled={saving} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
            {saving ? "Đang lưu..." : "Lưu"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Import Test ZIP Dialog ─────────────────────────── */
function ImportTestDialog({
  open,
  onOpenChange,
  bookId,
  onImported,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  bookId: string;
  onImported: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setFile(null);
      setUploading(false);
      setProgress(0);
      setResult(null);
    }
  }, [open]);

  function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    const f = files[0];
    if (!f.name.toLowerCase().endsWith(".zip")) {
      setResult({ ok: false, message: "Chỉ hỗ trợ file .zip" });
      return;
    }
    setFile(f);
    setResult(null);
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setProgress(10);
    try {
      const form = new FormData();
      form.append("zipFile", file);
      setProgress(30);
      const res = await api.post(`/teacher/exam-books/${bookId}/import`, form, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (e) => {
          if (e.total) setProgress(Math.round((e.loaded / e.total) * 60) + 30);
        },
      });
      setProgress(100);
      const msg =
        typeof res.data === "object" && res.data?.message
          ? res.data.message
          : "Import thành công!";
      setResult({ ok: true, message: msg });
      onImported();
    } catch (err: unknown) {
      setResult({
        ok: false,
        message: getApiErrorMessage(err, "Import thất bại. Vui lòng thử lại."),
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-2">
          <DialogTitle className="text-xl font-bold text-gray-900">Import Test từ ZIP</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Upload file ZIP chứa Excel + audio + images để tự động tạo test.
          </DialogDescription>
        </DialogHeader>

        {/* Dropzone */}
        {!result && (
          <div
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-colors cursor-pointer ${
              dragOver
                ? "border-[#2B59FF] bg-blue-50/50"
                : file
                  ? "border-green-300 bg-green-50/30"
                  : "border-gray-200 hover:border-gray-300 bg-gray-50/50"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".zip"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileArchive className="h-8 w-8 text-green-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900 text-sm">{file.name}</p>
                  <p className="text-xs text-[#6B7280]">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 rounded-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFile(null);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <>
                <Upload className="mx-auto h-10 w-10 text-gray-400 mb-3" />
                <p className="text-sm font-medium text-gray-700">Kéo thả file ZIP vào đây</p>
                <p className="text-xs text-[#6B7280] mt-1">hoặc nhấn để chọn file</p>
              </>
            )}
          </div>
        )}

        {/* Progress */}
        {uploading && (
          <div className="space-y-2 mt-2">
            <Progress value={progress} className="h-2 rounded-full" />
            <p className="text-xs text-[#6B7280] text-center">
              {progress < 90 ? "Đang upload và xử lý..." : "Đang import dữ liệu..."}
            </p>
          </div>
        )}

        {/* Result */}
        {result && (
          <div
            className={`flex items-start gap-3 p-4 rounded-2xl mt-2 ${
              result.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
            }`}
          >
            {result.ok ? (
              <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0 text-green-600" />
            ) : (
              <AlertCircle className="h-5 w-5 mt-0.5 shrink-0 text-red-600" />
            )}
            <p className="text-sm">{result.message}</p>
          </div>
        )}

        <DialogFooter className="mt-4 gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50"
          >
            {result ? "Đóng" : "Hủy"}
          </Button>
          {!result && (
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white"
            >
              {uploading ? "Đang xử lý..." : "Import"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ── Main Page ──────────────────────────────────────── */
export default function BookDetailPage({
  params: paramsPromise,
}: {
  params: Promise<{ id: string }>;
}) {
  const params = use(paramsPromise);
  const confirm = useConfirm();
  const [createTestOpen, setCreateTestOpen] = useState(false);
  const [editBookOpen, setEditBookOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [changeTarget, setChangeTarget] = useState<{ testId: string; testTitle: string; assignmentId: string } | null>(null);
  const [book, setBook] = useState<ExamBook | null>(null);
  const [assignments, setAssignments] = useState<ExamAssignment[]>([]);
  const [tests, setTests] = useState<ExamTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [published, setPublished] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [bookRes, testsRes, assignmentsRes] = await Promise.all([
        api.get(`/teacher/exam-books/${params.id}`),
        api.get(`/teacher/exam-books/${params.id}/tests`),
        api.get("/teacher/exam-assignments"),
      ]);
      const nextBook = unwrap<ExamBook>(bookRes);
      setBook(nextBook);
      setPublished(nextBook.is_published);
      setTests(unwrap<ExamTest[]>(testsRes));
      setAssignments(unwrap<ExamAssignment[]>(assignmentsRes));
    } catch (error) {
      setLoadError(
        getApiErrorMessage(error, "Không thể tải thông tin bộ đề. Vui lòng thử lại.")
      );
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => { loadData(); }, [loadData]);

  // Publish toggle
  async function handlePublishToggle(val: boolean) {
    setPublished(val);
    try {
      await api.patch(`/teacher/exam-books/${params.id}/publish`, { is_published: val });
      notify.success(
        val ? "Đã xuất bản bộ đề." : "Đã chuyển bộ đề về bản nháp."
      );
      addNotification({
        category: "course_status",
        title: val ? "Bộ đề đã xuất bản" : "Bộ đề chuyển về bản nháp",
        message: `Bộ đề "${book?.title ?? params.id}" đã được ${
          val ? "xuất bản" : "chuyển về bản nháp"
        }.`,
        href: `/dashboard/teacher/exam-management/books/${params.id}`,
      });
    } catch (error) {
      setPublished(!val); // revert on error
      notify.error(
        getApiErrorMessage(error, "Không thể cập nhật trạng thái xuất bản. Vui lòng thử lại.")
      );
    }
  }

  // Delete test
  async function handleDeleteTest(testId: string) {
    const confirmed = await confirm({
      title: "Xóa test?",
      description:
        "Bạn có chắc chắn muốn xóa test này? Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa test",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await api.delete(`/teacher/exam-tests/${testId}`);
      notify.success("Đã xóa test.");
      await loadData();
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể xóa test. Vui lòng thử lại.")
      );
    }
  }

  // Drag reorder: shown at once, then saved
  const [conversionTarget, setConversionTarget] = useState<ExamTest | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  async function handleDrop(idx: number) {
    if (dragIdx === null || dragIdx === idx) return;
    const next = [...tests];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(idx, 0, moved);
    setTests(next.map((test, i) => ({ ...test, test_no: i + 1 })));
    setDragIdx(null);
    try {
      await api.patch(
        `/teacher/exam-books/${params.id}/reorder`,
        next.map((test, i) => ({ test_id: test.test_id, order_index: i + 1 }))
      );
    } catch (error) {
      setTests(tests);
      notify.error(getApiErrorMessage(error, "Không thể lưu thứ tự. Vui lòng thử lại."));
    }
  }

  return (
    <div className="space-y-8 bg-[#F8F9FB] min-h-full p-2 sm:p-4 md:p-6 rounded-[32px]">
      {/* Load error */}
      {loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => loadData()}
            className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            Thử lại
          </button>
        </div>
      ) : null}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <Button variant="ghost" size="icon" asChild className="h-10 w-10 rounded-full hover:bg-white shrink-0">
          <Link href="/dashboard/teacher/exam-management/books">
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              {book?.title ?? "Chi tiết bộ đề"}
            </h1>
            {published ? (
              <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-0 font-medium px-2.5 py-0.5 rounded-full">
                <Globe className="mr-1.5 h-3.5 w-3.5" />
                Đã xuất bản
              </Badge>
            ) : (
              <Badge className="bg-gray-100 text-gray-700 hover:bg-gray-100 border-0 font-medium px-2.5 py-0.5 rounded-full">
                <GlobeLock className="mr-1.5 h-3.5 w-3.5" />
                Bản nháp
              </Badge>
            )}
          </div>
          <p className="text-[#6B7280] text-sm sm:text-base">
            {[book?.publisher, book?.year].filter(Boolean).join(" · ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
            <span className="font-medium">Xuất bản</span>
            <Switch checked={published} onCheckedChange={handlePublishToggle} className="data-[state=checked]:bg-[#2B59FF]" />
          </div>
          <Button variant="outline" onClick={() => setEditBookOpen(true)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50 bg-white shadow-sm flex-1 sm:flex-none">
            <Edit className="mr-2 h-4 w-4" />
            Sửa bộ đề
          </Button>
          <Button variant="outline" onClick={() => setImportOpen(true)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50 bg-white shadow-sm flex-1 sm:flex-none">
            <Upload className="mr-2 h-4 w-4" />
            Import ZIP
          </Button>
          <Button onClick={() => setCreateTestOpen(true)} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white shadow-sm shadow-blue-500/20 flex-1 sm:flex-none">
            <Plus className="mr-2 h-4 w-4" />
            Thêm Test
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-purple-50 rounded-2xl">
              <FileText className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#6B7280]">Tổng số Test</p>
              <div className="text-2xl font-bold text-gray-900 mt-0.5">{tests.length}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-blue-50 rounded-2xl">
              <BookOpen className="h-6 w-6 text-[#2B59FF]" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#6B7280]">Nhà xuất bản</p>
              <div className="text-lg font-bold text-gray-900 mt-1 truncate">{book?.publisher ?? "-"}</div>
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-orange-50 rounded-2xl">
              <Calendar className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#6B7280]">Năm xuất bản</p>
              <div className="text-2xl font-bold text-gray-900 mt-0.5">{book?.year ?? "-"}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tests Table */}
      <Card className="rounded-[24px] border-0 shadow-sm overflow-hidden bg-white">
        <CardHeader className="px-6 py-6 border-b border-gray-50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-lg font-bold text-gray-900">Danh sách Test</CardTitle>
            <CardDescription className="text-[#6B7280] text-sm mt-1">
              Kéo thả các hàng để sắp xếp. Thứ tự sẽ được lưu tự động.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-[#F8F9FB]/50">
                <TableRow className="border-b-0 hover:bg-transparent">
                  <TableHead className="w-[40px] pl-6 h-12"></TableHead>
                  <TableHead className="w-[80px] font-semibold text-gray-500 h-12">No.</TableHead>
                  <TableHead className="font-semibold text-gray-500 h-12">Tiêu đề</TableHead>
                  <TableHead className="font-semibold text-gray-500 h-12">Đề thi</TableHead>
                  <TableHead className="text-center font-semibold text-gray-500 h-12">Thời gian</TableHead>
                  <TableHead className="text-right font-semibold text-gray-500 pr-6 h-12">Hành động</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="px-6 py-6 text-sm text-[#6B7280]">Đang tải...</TableCell>
                  </TableRow>
                ) : tests.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="px-6 py-6 text-sm text-[#6B7280]">Chưa có test nào.</TableCell>
                  </TableRow>
                ) : tests.map((test, idx) => (
                  <TableRow
                    key={test.test_id}
                    draggable
                    onDragStart={() => setDragIdx(idx)}
                    onDragOver={(e: React.DragEvent<HTMLTableRowElement>) => e.preventDefault()}
                    onDrop={() => handleDrop(idx)}
                    className={`border-b border-gray-50 hover:bg-blue-50/30 transition-colors ${dragIdx === idx ? "opacity-50 bg-gray-50" : ""}`}
                  >
                    <TableCell className="pl-6 py-4">
                      <GripVertical className="h-4 w-4 text-gray-400 cursor-grab hover:text-gray-600 active:cursor-grabbing" />
                    </TableCell>
                    <TableCell className="font-mono text-[#6B7280] py-4">#{test.test_no}</TableCell>
                    <TableCell className="font-bold text-gray-900 py-4">{test.title}</TableCell>
                    <TableCell className="py-4">
                      <Badge className="bg-purple-50 text-purple-700 hover:bg-purple-100 border-0 font-medium px-2.5 py-0.5 rounded-md">
                        {test.assignment_title ?? "-"}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="flex items-center justify-center gap-1.5 text-[#6B7280]">
                        <Clock className="h-4 w-4" />
                        <span>{test.duration_minutes ?? "-"} min</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6 py-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-100 text-gray-500">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-lg border-gray-100 p-1.5">
                          <DropdownMenuItem
                            className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]"
                            onClick={() => setConversionTarget(test)}
                          >
                            <Calculator className="mr-2 h-4 w-4" />
                            Bảng quy đổi điểm
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]"
                            onClick={() => setChangeTarget({ testId: test.test_id, testTitle: test.title, assignmentId: test.assignment_id })}
                          >
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Đổi đề thi
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-gray-100 my-1" />
                          <DropdownMenuItem
                            className="rounded-lg cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700"
                            onClick={() => handleDeleteTest(test.test_id)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Xóa
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <CreateTestDialog open={createTestOpen} onOpenChange={setCreateTestOpen} book={book} assignments={assignments} onCreated={loadData} />
      <EditBookDialog open={editBookOpen} onOpenChange={setEditBookOpen} book={book} onSaved={loadData} />
      <ImportTestDialog open={importOpen} onOpenChange={setImportOpen} bookId={params.id} onImported={loadData} />
      {conversionTarget && (
        <ConversionTableDialog
          testId={conversionTarget.test_id}
          testTitle={conversionTarget.title}
          onClose={() => setConversionTarget(null)}
        />
      )}
      {changeTarget && (
        <ChangeAssignmentDialog
          open={!!changeTarget}
          onOpenChange={(v) => !v && setChangeTarget(null)}
          testId={changeTarget.testId}
          testTitle={changeTarget.testTitle}
          currentAssignmentId={changeTarget.assignmentId}
          assignments={assignments}
          onSaved={loadData}
        />
      )}
    </div>
  );
}