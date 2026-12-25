"use client";

import { useState, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import {
  Eye,
  Edit,
  Trash2,
  MoreHorizontal,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import api from "@/lib/axios";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { addNotification } from "@/lib/notifications";
import { useConfirm } from "@/components/ui/confirm-dialog";

type ExamBook = {
  book_id: string;
  title: string;
  publisher: string;
  year: number;
  total_tests: number;
  is_published: boolean;
  created_at: string;
};

function CreateBookDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onCreated: (book: ExamBook) => void;
}) {
  const [title, setTitle] = useState("");
  const [publisher, setPublisher] = useState("");
  const [year, setYear] = useState("");
  const [description, setDescription] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const clearError = (field: string) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) nextErrors.title = "Vui lòng nhập tiêu đề bộ đề.";
    if (year.trim() && !/^\d{4}$/.test(year.trim())) {
      nextErrors.year = "Năm xuất bản phải là 4 chữ số.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const res = await api.post("/teacher/exam-books", {
        title,
        publisher,
        year: year ? parseInt(year, 10) : undefined,
        description,
        thumbnail_url: thumbnail,
      });
      const data = ((res.data as any)?.data ?? res.data) as ExamBook;
      onCreated(data);
      notify.success("Tạo bộ đề thành công.");
      onOpenChange(false);
      setTitle("");
      setPublisher("");
      setYear("");
      setDescription("");
      setThumbnail("");
      setErrors({});
    } catch (error) {
      const fieldErrors = getApiFieldErrors(error);
      const mapped: Record<string, string> = {};
      if (fieldErrors.title) mapped.title = fieldErrors.title;
      if (fieldErrors.publisher) mapped.publisher = fieldErrors.publisher;
      if (fieldErrors.year) mapped.year = fieldErrors.year;
      if (fieldErrors.description) mapped.description = fieldErrors.description;
      if (fieldErrors.thumbnail_url || fieldErrors.thumbnail) {
        mapped.thumbnail = fieldErrors.thumbnail_url || fieldErrors.thumbnail;
      }
      if (Object.keys(mapped).length > 0) {
        setErrors(mapped);
      } else {
        notify.error(
          getApiErrorMessage(error, "Không thể tạo bộ đề. Vui lòng thử lại.")
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Tạo bộ đề</DialogTitle>
          <DialogDescription className="text-[#6B7280]">
            Thêm một bộ đề thi mới. Bạn có thể thêm các bài test sau khi tạo bộ đề.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="title" className="font-medium text-gray-700">Tiêu đề</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearError("title");
              }}
              required
              aria-invalid={!!errors.title}
              placeholder="e.g. ETS 2024"
              className={`rounded-xl focus-visible:ring-[#2B59FF] ${errors.title ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="publisher" className="font-medium text-gray-700">Nhà xuất bản</Label>
              <Input
                id="publisher"
                value={publisher}
                onChange={(e) => {
                  setPublisher(e.target.value);
                  clearError("publisher");
                }}
                aria-invalid={!!errors.publisher}
                placeholder="e.g. ETS"
                className={`rounded-xl focus-visible:ring-[#2B59FF] ${errors.publisher ? "border-red-500" : "border-gray-200"}`}
              />
              {errors.publisher && <p className="text-xs text-red-600">{errors.publisher}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="year" className="font-medium text-gray-700">Năm xuất bản</Label>
              <Input
                id="year"
                type="number"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  clearError("year");
                }}
                aria-invalid={!!errors.year}
                placeholder="2024"
                className={`rounded-xl focus-visible:ring-[#2B59FF] ${errors.year ? "border-red-500" : "border-gray-200"}`}
              />
              {errors.year && <p className="text-xs text-red-600">{errors.year}</p>}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className="font-medium text-gray-700">Mô tả</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                clearError("description");
              }}
              aria-invalid={!!errors.description}
              placeholder="Nhập mô tả (không bắt buộc)"
              rows={3}
              className={`rounded-xl focus-visible:ring-[#2B59FF] resize-none ${errors.description ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.description && <p className="text-xs text-red-600">{errors.description}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="thumbnail" className="font-medium text-gray-700">Ảnh bìa (URL)</Label>
            <Input
              id="thumbnail"
              value={thumbnail}
              onChange={(e) => {
                setThumbnail(e.target.value);
                clearError("thumbnail");
              }}
              aria-invalid={!!errors.thumbnail}
              placeholder="https://..."
              className={`rounded-xl focus-visible:ring-[#2B59FF] ${errors.thumbnail ? "border-red-500" : "border-gray-200"}`}
            />
            {errors.thumbnail && <p className="text-xs text-red-600">{errors.thumbnail}</p>}
          </div>
          <DialogFooter className="mt-6 gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
              Hủy
            </Button>
            <Button type="submit" disabled={submitting} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
              {submitting ? "Đang tạo..." : "Tạo bộ đề"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ExamBooksPage() {
  const confirm = useConfirm();
  const [books, setBooks] = useState<ExamBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadBooks() {
      try {
        setLoading(true);
        setLoadError("");
        const res = await api.get("/teacher/exam-books");
        if (!cancelled) {
          const raw = ((res.data as any)?.data ?? res.data) as ExamBook[];
          setBooks(raw);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            getApiErrorMessage(error, "Không thể tải danh sách bộ đề. Vui lòng thử lại.")
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadBooks();
    return () => { cancelled = true; };
  }, [retryKey]);

  async function deleteBook(id: string, title: string) {
    const confirmed = await confirm({
      title: "Xóa bộ đề thi",
      description: `Bạn có chắc chắn muốn xóa vĩnh viễn "${title}" cùng tất cả các bài test bên trong? Hành động này không thể hoàn tác.`,
      confirmLabel: "Xóa bộ đề",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await api.delete(`/teacher/exam-books/${id}`);
      setBooks(items => items.filter(b => b.book_id !== id));
      notify.success("Đã xóa bộ đề thi.");
    } catch (error) {
      notify.error(
        getApiErrorMessage(error, "Không thể xóa bộ đề. Vui lòng thử lại.")
      );
    }
  }

  async function togglePublish(id: string, title: string, currentStatus: boolean) {
    const nextStatus = !currentStatus;
    setBooks(items => items.map(b => b.book_id === id ? { ...b, is_published: nextStatus } : b));
    try {
      await api.patch(`/teacher/exam-books/${id}/publish`, { is_published: nextStatus });
      const message = nextStatus ? "Đã xuất bản bộ đề." : "Đã chuyển bộ đề về bản nháp.";
      notify.success(message);
      addNotification({
        category: "course_status",
        title: "Trạng thái bộ đề thay đổi",
        message: `Bộ đề "${title}" đã được ${nextStatus ? "xuất bản" : "chuyển về bản nháp"}.`,
        href: "/dashboard/teacher/exam-management/books",
        dedupeKey: `exam-book-status:${id}:${nextStatus ? "published" : "draft"}`,
      });
    } catch (error) {
      setBooks(items => items.map(b => b.book_id === id ? { ...b, is_published: currentStatus } : b));
      notify.error(
        getApiErrorMessage(error, "Không thể cập nhật trạng thái xuất bản. Vui lòng thử lại.")
      );
    }
  }

  return (
    <div className="space-y-6 bg-[#F8F9FB] min-h-full p-2 sm:p-4 md:p-6">
      {/* Header Card */}
      <div className="bg-white rounded-[24px] border border-gray-100 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">Good afternoon 👋</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">Bộ đề thi</h1>
          <p className="text-[#6B7280] text-sm">Quản lý các bộ đề thi TOEIC và bài test bên trong.</p>
        </div>
        <div className="hidden sm:block text-right">
          <div className="text-xl font-bold text-gray-900">17:57</div>
          <div className="text-sm text-gray-500">Wednesday, 22/07/2026</div>
        </div>
      </div>

      {/* Main Content Card */}
      <div className="bg-white rounded-[24px] border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Tất cả bộ đề</h2>
            <p className="text-[#6B7280] text-sm mt-1">Mỗi bộ đề bao gồm nhiều bài test được liên kết với ngân hàng câu hỏi.</p>
          </div>
          <Button onClick={() => setCreateOpen(true)} className="rounded-[12px] bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white shadow-sm w-full sm:w-auto h-11 px-6">
            + Tạo bộ đề
          </Button>
        </div>

        {loading ? (
          <div className="rounded-[20px] border border-gray-100 p-6 text-sm text-[#6B7280]">Đang tải bộ đề...</div>
        ) : loadError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => setRetryKey((key) => key + 1)}
              className="shrink-0 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              Thử lại
            </button>
          </div>
        ) : books.length === 0 ? (
          <div className="rounded-[20px] border border-gray-100 p-6 text-sm text-[#6B7280]">Chưa có bộ đề nào.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {books.map((book) => (
              <div key={book.book_id} className="border border-gray-100 rounded-[20px] p-5 hover:border-blue-100 hover:shadow-sm transition-all bg-white flex flex-col">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-900 text-lg">{book.title}</h3>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg hover:bg-gray-50 text-gray-400 -mr-2 -mt-1">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40 rounded-xl shadow-lg border-gray-100 p-1.5">
                      <DropdownMenuItem asChild className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]">
                        <Link href={`/dashboard/teacher/exam-management/books/${book.book_id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          Xem chi tiết
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="rounded-lg cursor-pointer text-gray-700 focus:bg-blue-50 focus:text-[#2B59FF]">
                        <Edit className="mr-2 h-4 w-4" />
                        Chỉnh sửa
                      </DropdownMenuItem>
                      <DropdownMenuSeparator className="bg-gray-100 my-1" />
                      <DropdownMenuItem
                        className="rounded-lg cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-700"
                        onClick={() => deleteBook(book.book_id, book.title)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Xóa
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="text-[#6B7280] text-sm mb-4">
                  {book.publisher} • {book.year}
                </p>
                
                <div className="flex items-center gap-4 text-sm text-[#6B7280] mb-6">
                  <div className="flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4" /> {book.total_tests} tests
                  </div>
                </div>

                <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                  <Button variant="outline" asChild className="rounded-[10px] text-gray-700 border-gray-200 hover:bg-gray-50 h-9 px-4">
                    <Link href={`/dashboard/teacher/exam-management/books/${book.book_id}`}>Quản lý</Link>
                  </Button>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">{book.is_published ? "Đã xuất bản" : "Bản nháp"}</span>
                    <Switch
                      checked={book.is_published}
                      onCheckedChange={() => togglePublish(book.book_id, book.title, book.is_published)}
                      className="data-[state=checked]:bg-[#2B59FF]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateBookDialog open={createOpen} onOpenChange={setCreateOpen} onCreated={b => setBooks(items => [b, ...items])} />
    </div>
  );
}