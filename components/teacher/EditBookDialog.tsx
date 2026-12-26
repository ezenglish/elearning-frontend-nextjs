"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/api-error";
import api from "@/lib/axios";
import { notify } from "@/lib/notify";

export type EditableBook = {
  book_id: string;
  title: string;
  publisher?: string | null;
  year?: number | null;
  description?: string | null;
};

const inputClass = "rounded-xl border-gray-200 focus-visible:ring-[#2B59FF]";

/** Mount it when a book is chosen; it starts with that book's values. */
export default function EditBookDialog({
  book,
  onClose,
  onSaved,
}: {
  book: EditableBook;
  onClose: () => void;
  onSaved: (changes: { title: string; publisher: string; year?: number; description: string }) => void;
}) {
  const [title, setTitle] = useState(book.title);
  const [publisher, setPublisher] = useState(book.publisher ?? "");
  const [year, setYear] = useState(book.year?.toString() ?? "");
  const [description, setDescription] = useState(book.description ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) {
      notify.error("Vui lòng nhập tiêu đề bộ đề.");
      return;
    }
    if (year && !/^\d{4}$/.test(year)) {
      notify.error("Năm xuất bản phải là 4 chữ số.");
      return;
    }
    const changes = {
      title: title.trim(),
      publisher: publisher.trim(),
      year: year ? Number(year) : undefined,
      description: description.trim(),
    };
    setSaving(true);
    try {
      await api.put(`/teacher/exam-books/${book.book_id}`, changes);
      notify.success("Cập nhật bộ đề thành công.");
      onSaved(changes);
      onClose();
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể cập nhật bộ đề. Vui lòng thử lại."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open: boolean) => !open && onClose()}>
      <DialogContent className="sm:max-w-[480px] rounded-[24px] p-6 border-0 shadow-lg">
        <DialogHeader className="mb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">Sửa bộ đề</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} noValidate className="space-y-5 py-2">
          <div className="space-y-2">
            <Label htmlFor="edit-book-title" className="font-medium text-gray-700">Tiêu đề</Label>
            <Input id="edit-book-title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-book-publisher" className="font-medium text-gray-700">Nhà xuất bản</Label>
              <Input id="edit-book-publisher" value={publisher} onChange={(e) => setPublisher(e.target.value)} className={inputClass} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-book-year" className="font-medium text-gray-700">Năm xuất bản</Label>
              <Input id="edit-book-year" type="number" value={year} onChange={(e) => setYear(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-book-description" className="font-medium text-gray-700">Mô tả</Label>
            <Input id="edit-book-description" value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
          </div>
          <DialogFooter className="mt-6 gap-2">
            <Button type="button" variant="outline" onClick={onClose} className="rounded-xl border-gray-200 text-gray-700 hover:bg-gray-50">
              Hủy
            </Button>
            <Button type="submit" disabled={saving} className="rounded-xl bg-[#2B59FF] hover:bg-[#2B59FF]/90 text-white">
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
