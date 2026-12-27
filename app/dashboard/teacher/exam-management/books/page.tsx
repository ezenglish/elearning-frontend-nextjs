"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Library, Pencil, Plus, Trash2 } from "lucide-react";
import DataState from "@/components/dashboard/DataState";
import ErrorState from "@/components/dashboard/ErrorState";
import BookFormDialog from "@/components/teacher/exam/BookFormDialog";
import ExamFrame from "@/components/teacher/exam/ExamFrame";
import MoreMenu from "@/components/teacher/exam/MoreMenu";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { getApiErrorMessage } from "@/lib/api-error";
import api from "@/lib/axios";
import { notify } from "@/lib/notify";

type ExamBook = {
  book_id: string;
  title: string;
  publisher?: string | null;
  year?: number | null;
  description?: string | null;
  thumbnail_url?: string | null;
  total_tests: number;
  is_published: boolean;
};

export default function ExamBooksPage() {
  const confirm = useConfirm();
  const [books, setBooks] = useState<ExamBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ExamBook | null>(null);

  const load = useCallback(
    () =>
      api
        .get("/teacher/exam-books")
        .then(({ data }) => {
          setBooks(data?.data ?? data);
          setLoadError("");
        })
        .catch((error) =>
          setLoadError(getApiErrorMessage(error, "Không thể tải danh sách bộ đề. Vui lòng thử lại."))
        )
        .finally(() => setLoading(false)),
    []
  );
  useEffect(() => {
    void load();
  }, [load]);

  const patch = (id: string, changes: Partial<ExamBook>) =>
    setBooks((items) => items.map((item) => (item.book_id === id ? { ...item, ...changes } : item)));

  async function remove(book: ExamBook) {
    const confirmed = await confirm({
      title: "Xóa bộ đề?",
      description: `Bạn sẽ xóa “${book.title}” cùng tất cả bài test bên trong. Thao tác này không thể hoàn tác.`,
      confirmLabel: "Xóa bộ đề",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await api.delete(`/teacher/exam-books/${book.book_id}`);
      setBooks((items) => items.filter((item) => item.book_id !== book.book_id));
      notify.success("Đã xóa bộ đề.");
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể xóa bộ đề. Vui lòng thử lại."));
    }
  }

  async function togglePublish(book: ExamBook) {
    const next = !book.is_published;
    patch(book.book_id, { is_published: next });
    try {
      await api.patch(`/teacher/exam-books/${book.book_id}/publish`, { is_published: next });
      notify.success(next ? "Đã xuất bản bộ đề." : "Đã chuyển bộ đề về bản nháp.");
    } catch (error) {
      patch(book.book_id, { is_published: book.is_published });
      notify.error(getApiErrorMessage(error, "Không thể đổi trạng thái xuất bản. Vui lòng thử lại."));
    }
  }

  return (
    <ExamFrame
      title="Bộ đề thi"
      subtitle="Mỗi bộ gồm nhiều bài test, học viên thấy khi được xuất bản."
      actions={
        <Button onClick={() => setCreating(true)}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Tạo bộ đề
        </Button>
      }
    >
      {loadError ? (
        <ErrorState message={loadError} onRetry={load} />
      ) : books.length === 0 ? (
        <div className="soft-card p-6">
          <DataState
            loading={loading}
            error=""
            empty="Chưa có bộ đề nào"
            hint="Tạo bộ đề, sau đó thêm bài test hoặc nhập từ file ZIP."
          />
        </div>
      ) : (
        <ul className="grid gap-4 sm:gap-6 md:grid-cols-2 xl:grid-cols-3">
          {books.map((book) => (
            <li key={book.book_id} className="soft-card flex flex-col gap-4 p-6">
              <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-primary-light text-primary">
                {book.thumbnail_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- the cover can be on any host
                  <img src={book.thumbnail_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Library className="h-7 w-7" aria-hidden="true" />
                )}
              </div>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words text-lg font-bold text-slate-900">{book.title}</h2>
                  <p className="text-sm text-slate-600">
                    {[book.publisher, book.year, `${book.total_tests} đề`].filter(Boolean).join(", ")}
                  </p>
                </div>
                <div className="-mr-2 -mt-1.5 shrink-0">
                  <MoreMenu label={book.title}>
                    <DropdownMenuItem onClick={() => setEditing(book)}>
                      <Pencil className="h-5 w-5" aria-hidden="true" />
                      Sửa bộ đề
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-700" onClick={() => remove(book)}>
                      <Trash2 className="h-5 w-5" aria-hidden="true" />
                      Xóa
                    </DropdownMenuItem>
                  </MoreMenu>
                </div>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Switch
                    aria-label={`Xuất bản ${book.title}`}
                    checked={book.is_published}
                    onCheckedChange={() => togglePublish(book)}
                  />
                  {book.is_published ? "Đã xuất bản" : "Bản nháp"}
                </span>
                <Link
                  href={`/dashboard/teacher/exam-management/books/${book.book_id}`}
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
        <BookFormDialog<ExamBook>
          onClose={() => setCreating(false)}
          onSaved={(book) => setBooks((items) => [book, ...items])}
        />
      )}
      {editing && (
        <BookFormDialog
          book={editing}
          onClose={() => setEditing(null)}
          onSaved={(book) => patch(book.book_id, book)}
        />
      )}
    </ExamFrame>
  );
}
