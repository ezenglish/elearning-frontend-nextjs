"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Calculator, GripVertical, Pencil, Plus, RefreshCw, Trash2, Upload } from "lucide-react";
import DataState from "@/components/dashboard/DataState";
import ErrorState from "@/components/dashboard/ErrorState";
import ConversionTableDialog from "@/components/teacher/ConversionTableDialog";
import BookFormDialog from "@/components/teacher/exam/BookFormDialog";
import ExamFrame from "@/components/teacher/exam/ExamFrame";
import MoreMenu from "@/components/teacher/exam/MoreMenu";
import {
  AddTestDialog,
  ChangeExamDialog,
  ImportZipDialog,
  type ExamOption,
} from "@/components/teacher/exam/TestDialogs";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/components/ui/confirm-dialog";
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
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
  is_published: boolean;
};

type ExamTest = {
  test_id: string;
  test_no: number;
  title: string;
  assignment_id: string;
  assignment_title?: string;
  duration_minutes?: number;
  question_count: number;
};

const unwrap = <T,>({ data }: { data: { data?: T } | T }): T =>
  data && typeof data === "object" && "data" in data ? (data.data as T) : (data as T);

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const confirm = useConfirm();
  const [book, setBook] = useState<ExamBook | null>(null);
  const [exams, setExams] = useState<ExamOption[]>([]);
  const [tests, setTests] = useState<ExamTest[]>([]);
  const [loadError, setLoadError] = useState("");
  const [dialog, setDialog] = useState<"test" | "book" | "zip" | null>(null);
  const [importing, setImporting] = useState<ExamTest | null>(null);
  const [changing, setChanging] = useState<ExamTest | null>(null);
  const [converting, setConverting] = useState<ExamTest | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const load = useCallback(
    () =>
      Promise.all([
        api.get(`/teacher/exam-books/${id}`),
        api.get(`/teacher/exam-books/${id}/tests`),
        api.get("/teacher/exam-assignments"),
      ])
        .then(([bookRes, testsRes, examsRes]) => {
          setBook(unwrap<ExamBook>(bookRes));
          setTests(unwrap<ExamTest[]>(testsRes));
          setExams(unwrap<ExamOption[]>(examsRes));
          setLoadError("");
        })
        .catch((error) => setLoadError(getApiErrorMessage(error, "Không thể tải bộ đề. Vui lòng thử lại."))),
    [id]
  );
  useEffect(() => {
    void load();
  }, [load]);

  async function togglePublish(next: boolean) {
    if (!book) return;
    setBook({ ...book, is_published: next });
    try {
      await api.patch(`/teacher/exam-books/${id}/publish`, { is_published: next });
      notify.success(next ? "Đã xuất bản bộ đề." : "Đã chuyển bộ đề về bản nháp.");
    } catch (error) {
      setBook({ ...book, is_published: !next });
      notify.error(getApiErrorMessage(error, "Không thể đổi trạng thái xuất bản. Vui lòng thử lại."));
    }
  }

  async function removeTest(test: ExamTest) {
    const confirmed = await confirm({
      title: `Xóa ${test.title}?`,
      description: "Test sẽ bị gỡ khỏi bộ đề. Thao tác này không thể hoàn tác.",
      confirmLabel: "Xóa test",
      cancelLabel: "Hủy",
      variant: "danger",
    });
    if (!confirmed) return;
    try {
      await api.delete(`/teacher/exam-tests/${test.test_id}`);
      notify.success("Đã xóa test.");
      await load();
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể xóa test. Vui lòng thử lại."));
    }
  }

  // Shown at once, then saved.
  async function move(from: number, to: number) {
    setDragIndex(null);
    if (from === to || to < 0 || to >= tests.length) return;
    const next = [...tests];
    next.splice(to, 0, ...next.splice(from, 1));
    setTests(next.map((test, index) => ({ ...test, test_no: index + 1 })));
    try {
      await api.patch(
        `/teacher/exam-books/${id}/reorder`,
        next.map((test, index) => ({ test_id: test.test_id, order_index: index + 1 }))
      );
    } catch (error) {
      setTests(tests);
      notify.error(getApiErrorMessage(error, "Không thể lưu thứ tự. Vui lòng thử lại."));
    }
  }

  const subtitle = book
    ? [book.publisher, book.year && `xuất bản năm ${book.year}`].filter(Boolean).join(", ")
    : undefined;

  return (
    <ExamFrame
      title={book?.title ?? "Chi tiết bộ đề"}
      subtitle={subtitle}
      back={{ label: "Về danh sách bộ đề", href: "/dashboard/teacher/exam-management/books" }}
      actions={
        <Button onClick={() => setDialog("test")} disabled={!book}>
          <Plus className="h-5 w-5" aria-hidden="true" />
          Thêm test
        </Button>
      }
    >
      {loadError ? (
        <ErrorState message={loadError} onRetry={load} />
      ) : !book ? (
        <div role="status" className="space-y-6">
          <span className="sr-only">Đang tải bộ đề...</span>
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="soft-card flex flex-wrap items-center justify-between gap-4 p-5 sm:px-6">
            <div className="flex items-center gap-3">
              <Switch aria-label="Xuất bản bộ đề" checked={book.is_published} onCheckedChange={togglePublish} />
              <div>
                <p className="font-bold text-slate-900">{book.is_published ? "Đã xuất bản" : "Bản nháp"}</p>
                <p className="text-sm text-slate-600">
                  {book.is_published
                    ? "Học viên thấy bộ đề này trong Luyện đề."
                    : "Học viên chưa thấy bộ đề này."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" onClick={() => setDialog("zip")}>
                <Upload className="h-[18px] w-[18px]" aria-hidden="true" />
                Nhập từ ZIP
              </Button>
              <Button variant="outline" size="sm" onClick={() => setDialog("book")}>
                <Pencil className="h-[18px] w-[18px]" aria-hidden="true" />
                Sửa bộ đề
              </Button>
            </div>
          </div>

          <section>
            <h2 className="text-lg font-bold text-slate-900">Danh sách test</h2>
            <p className="text-sm text-slate-600">Kéo hàng để sắp xếp, thứ tự được lưu tự động.</p>
            <div className="soft-card mt-4 overflow-hidden">
              {tests.length === 0 ? (
                <div className="p-6">
                  <DataState
                    loading={false}
                    error=""
                    empty="Bộ đề chưa có test nào"
                    hint="Thêm test mới hoặc nhập cả đề từ file ZIP."
                  />
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {tests.map((test, index) => (
                    <li
                      key={test.test_id}
                      draggable
                      onDragStart={() => setDragIndex(index)}
                      onDragEnd={() => setDragIndex(null)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={() => dragIndex !== null && move(dragIndex, index)}
                      className={`flex items-center gap-3 px-4 py-3 sm:px-6 ${dragIndex === index ? "opacity-50" : ""}`}
                    >
                      <button
                        type="button"
                        aria-label={`Đổi vị trí ${test.title}, dùng phím mũi tên lên hoặc xuống`}
                        onKeyDown={(event) => {
                          const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
                          if (!step) return;
                          event.preventDefault();
                          void move(index, index + step);
                        }}
                        className="focus-ring -ml-2 cursor-grab rounded-lg p-2 text-slate-500 active:cursor-grabbing"
                      >
                        <GripVertical className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[1fr_1fr_7rem] sm:items-center sm:gap-4">
                        <p className="break-words font-bold text-slate-900">{test.title}</p>
                        <div className="text-sm text-slate-600">
                          <Link
                            href={`/dashboard/teacher/exam-management/assignments/${test.assignment_id}`}
                            className="focus-ring break-words rounded font-semibold text-primary-hover hover:underline"
                          >
                            {test.assignment_title ?? "Xem đề"}
                          </Link>
                          <p>{test.question_count > 0 ? `${test.question_count} câu hỏi` : "Chưa có câu hỏi, học viên chưa thấy"}</p>
                        </div>
                        <p className="text-sm text-slate-600">{test.duration_minutes ?? 120} phút</p>
                      </div>
                      <MoreMenu label={test.title}>
                        {test.question_count === 0 && (
                          <DropdownMenuItem onClick={() => setImporting(test)}>
                            <Upload className="h-5 w-5" aria-hidden="true" />
                            Nhập câu hỏi từ ZIP
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => setConverting(test)}>
                          <Calculator className="h-5 w-5" aria-hidden="true" />
                          Bảng quy đổi điểm
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setChanging(test)}>
                          <RefreshCw className="h-5 w-5" aria-hidden="true" />
                          Đổi đề thi
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-700" onClick={() => removeTest(test)}>
                          <Trash2 className="h-5 w-5" aria-hidden="true" />
                          Xóa
                        </DropdownMenuItem>
                      </MoreMenu>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}

      {book && dialog === "test" && (
        <AddTestDialog
          bookId={id}
          bookTitle={book.title}
          nextNo={Math.max(0, ...tests.map((test) => test.test_no)) + 1}
          onClose={() => setDialog(null)}
          onSaved={load}
        />
      )}
      {book && dialog === "book" && (
        <BookFormDialog book={book} onClose={() => setDialog(null)} onSaved={setBook} />
      )}
      {dialog === "zip" && <ImportZipDialog bookId={id} onClose={() => setDialog(null)} onSaved={load} />}
      {importing && (
        <ImportZipDialog bookId={id} test={importing} onClose={() => setImporting(null)} onSaved={load} />
      )}
      {changing && (
        <ChangeExamDialog
          testId={changing.test_id}
          testTitle={changing.title}
          examId={changing.assignment_id}
          exams={exams}
          onClose={() => setChanging(null)}
          onSaved={load}
        />
      )}
      {converting && (
        <ConversionTableDialog
          testId={converting.test_id}
          testTitle={converting.title}
          onClose={() => setConverting(null)}
        />
      )}
    </ExamFrame>
  );
}
