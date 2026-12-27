"use client";

import { useRef, useState, type FormEvent } from "react";
import { CheckCircle2, FileArchive, Plus, RefreshCw, TriangleAlert, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import Field from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import Modal from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { Select, SelectItem } from "@/components/ui/select";
import { getApiErrorMessage } from "@/lib/api-error";
import api from "@/lib/axios";
import { notify } from "@/lib/notify";

export type ExamOption = { assignment_id: string; title: string; in_book?: boolean };

/** Creates a new test of a book. Its questions come afterwards. */
export function AddTestDialog({
  bookId,
  bookTitle,
  nextNo,
  onClose,
  onSaved,
}: {
  bookId: string;
  bookTitle: string;
  nextNo: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [testNo, setTestNo] = useState(String(nextNo));
  const [duration, setDuration] = useState("120");
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.post("/teacher/exam-tests", {
        book_id: bookId,
        test_no: Number(testNo),
        title: title.trim() || undefined,
        duration_minutes: duration ? Number(duration) : undefined,
      });
      notify.success("Đã thêm test. Bạn có thể nhập câu hỏi từ file ZIP.");
      onSaved();
      onClose();
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể thêm test. Vui lòng thử lại."));
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`Thêm test vào ${bookTitle}`}
      description="Test mới thuộc riêng bộ đề này. Bạn nhập câu hỏi sau khi tạo."
      icon={Plus}
      width={520}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit" form="test-form" disabled={saving}>
            {saving ? "Đang thêm..." : "Thêm test"}
          </Button>
        </>
      }
    >
      <form id="test-form" onSubmit={submit} className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Số thứ tự" required>
            <Input type="number" min="1" required value={testNo} onChange={(event) => setTestNo(event.target.value)} />
          </Field>
          <Field label="Thời gian (phút)">
            <Input type="number" min="1" value={duration} onChange={(event) => setDuration(event.target.value)} />
          </Field>
        </div>
        <Field label="Tiêu đề" optional>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={`Test ${testNo}`} />
        </Field>
      </form>
    </Modal>
  );
}

/** Points a test of a book at an exam of the bank that no other test uses. */
export function ChangeExamDialog({
  testId,
  testTitle,
  examId: current,
  exams,
  onClose,
  onSaved,
}: {
  testId: string;
  testTitle: string;
  examId: string;
  exams: ExamOption[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [examId, setExamId] = useState(current);
  const available = exams.filter((exam) => exam.assignment_id === current || !exam.in_book);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      await api.patch(`/teacher/exam-tests/${testId}/assignment`, { assignment_id: examId });
      notify.success(`Đã đổi đề thi cho ${testTitle}.`);
      onSaved();
      onClose();
    } catch (error) {
      notify.error(getApiErrorMessage(error, "Không thể đổi đề thi. Vui lòng thử lại."));
      setSaving(false);
    }
  }

  return (
    <Modal
      title={`Đổi đề thi cho ${testTitle}`}
      description="Chỉ hiện các đề chưa thuộc test nào."
      icon={RefreshCw}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Hủy
          </Button>
          <Button onClick={save} disabled={saving || examId === current}>
            {saving ? "Đang lưu..." : "Lưu"}
          </Button>
        </>
      }
    >
      <Field label="Đề thi">
        <Select value={examId} onValueChange={setExamId}>
          {available.map((exam) => (
            <SelectItem key={exam.assignment_id} value={exam.assignment_id}>
              {exam.title}
            </SelectItem>
          ))}
        </Select>
      </Field>
    </Modal>
  );
}

/**
 * Reads a ZIP with the questions in Excel, the audio and the pictures. It fills
 * `test` when given, otherwise the test the Excel file names.
 */
export function ImportZipDialog({
  bookId,
  test,
  onClose,
  onSaved,
}: {
  bookId: string;
  test?: { test_no: number; title: string };
  onClose: () => void;
  onSaved: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploading = progress !== null;

  function choose(chosen?: File) {
    if (!chosen) return;
    const isZip = chosen.name.toLowerCase().endsWith(".zip");
    setFile(isZip ? chosen : null);
    setError(isZip ? "" : "Chỉ nhận file .zip.");
  }

  async function upload() {
    if (!file) return;
    setError("");
    setProgress(0);
    try {
      const form = new FormData();
      // Before the file, so the server has it when the file arrives.
      if (test) form.append("test_no", String(test.test_no));
      form.append("zipFile", file);
      const { data } = await api.post(`/teacher/exam-books/${bookId}/import`, form, {
        headers: { "Content-Type": "multipart/form-data" },
        // The last tenth is for the server, which reads the file after the upload.
        onUploadProgress: ({ loaded, total }) => total && setProgress(Math.round((loaded / total) * 90)),
      });
      setDone(data?.message ?? "Đã nhập đề.");
      onSaved();
    } catch (err) {
      setError(getApiErrorMessage(err, "Chưa nhập được file này. Vui lòng thử lại."));
    } finally {
      setProgress(null);
    }
  }

  return (
    <Modal
      title={test ? `Nhập câu hỏi cho ${test.title}` : "Nhập đề từ file ZIP"}
      description={`File ZIP gồm Excel câu hỏi, audio và hình ảnh.${
        test ? ` Trong Excel, test_no phải là ${test.test_no}.` : ""
      }`}
      icon={FileArchive}
      width={520}
      onClose={() => !uploading && onClose()}
      footer={
        done ? (
          <Button onClick={onClose}>Đóng</Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose} disabled={uploading}>
              Hủy
            </Button>
            <Button onClick={upload} disabled={!file || uploading}>
              {uploading ? "Đang nhập..." : "Nhập đề"}
            </Button>
          </>
        )
      }
    >
      <div className="space-y-4" aria-live="polite">
        {done ? (
          <p className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {done}
          </p>
        ) : uploading ? (
          <div className="space-y-3">
            <p className="break-words font-semibold text-slate-900">{file?.name}</p>
            <Progress value={progress} aria-label="Tiến độ nhập đề" />
            <p className="text-sm text-slate-600">
              {progress < 90 ? "Đang tải file lên." : "Đang đọc câu hỏi và lưu vào bộ đề."} Bạn đừng đóng cửa sổ này.
            </p>
          </div>
        ) : (
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragOver(false);
              choose(event.dataTransfer.files[0]);
            }}
            className={`rounded-2xl border-2 border-dashed p-8 text-center ${
              dragOver ? "border-primary bg-primary-light" : "border-slate-300"
            }`}
          >
            <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary-light text-primary-hover">
              <Upload className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="break-words font-bold text-slate-900">{file ? file.name : "Kéo file ZIP vào đây"}</p>
            <p className="mt-1 text-sm text-slate-600">
              {file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : "hoặc chọn file từ máy của bạn"}
            </p>
            <Button variant="outline" size="sm" className="mt-3" onClick={() => inputRef.current?.click()}>
              {file ? "Chọn file khác" : "Chọn file"}
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept=".zip"
              aria-label="File ZIP"
              className="hidden"
              onChange={(event) => choose(event.target.files?.[0])}
            />
          </div>
        )}
        {error ? (
          <p role="alert" className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-800">
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
