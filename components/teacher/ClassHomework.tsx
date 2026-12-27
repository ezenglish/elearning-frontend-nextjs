"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BellRing, ChevronDown } from "lucide-react";
import DataState from "@/components/dashboard/DataState";
import { Button } from "@/components/ui/button";
import { TEACHER_ROUTES } from "@/constants/routes";
import { getApiErrorMessage } from "@/lib/api-error";
import { dueLabel, formatDay } from "@/lib/day";
import { notify } from "@/lib/notify";
import { classReportService } from "@/services/class-report.service";
import type { ClassHomeworkItem } from "@/types/class-report";

/** Homework of the class: who has not handed in, the due date and a reminder. */
export default function ClassHomework({ classId }: { classId: string }) {
  const [items, setItems] = useState<ClassHomeworkItem[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      classReportService
        .getHomework(classId)
        .then((data) => {
          setItems(data);
          setError("");
        })
        .catch((err) => setError(getApiErrorMessage(err, "Không tải được danh sách bài tập."))),
    [classId]
  );
  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900">Bài tập của lớp</h2>
      <p className="text-sm text-slate-600">
        Xem ai chưa nộp, đặt hạn nộp cho riêng lớp này và nhắc học viên qua thông báo.
      </p>
      {items && items.length > 0 ? (
        <ul className="mt-4 space-y-4">
          {items.map((item) => (
            <HomeworkRow key={item.assignmentId} classId={classId} item={item} onChanged={load} />
          ))}
        </ul>
      ) : (
        <div className="soft-card mt-4 p-6">
          <DataState
            loading={!items && !error}
            error={error}
            empty="Lớp chưa có bài tập nào"
            hint="Tạo và xuất bản bài tập trong nội dung khóa học, bài tập sẽ hiện ở đây."
          />
        </div>
      )}
    </section>
  );
}

function HomeworkRow({
  classId,
  item,
  onChanged,
}: {
  classId: string;
  item: ClassHomeworkItem;
  onChanged: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dueDate, setDueDate] = useState(item.dueDate ?? "");
  const due = item.dueDate ? dueLabel(item.dueDate) : null;
  const toRemind = item.missing.filter((student) => !student.remindedToday);

  const run = async (action: () => Promise<string>, failed: string) => {
    setBusy(true);
    try {
      notify.success(await action());
      await onChanged();
    } catch (err) {
      notify.error(getApiErrorMessage(err, failed));
    } finally {
      setBusy(false);
    }
  };

  const remind = () =>
    run(async () => {
      const { sent } = await classReportService.remind(classId, item.assignmentId);
      return sent ? `Đã nhắc ${sent} học viên.` : "Hôm nay các học viên này đã được nhắc rồi.";
    }, "Chưa gửi được lời nhắc. Vui lòng thử lại.");

  const saveDueDate = (value: string) =>
    run(async () => {
      await classReportService.setDueDate(classId, item.assignmentId, value || null);
      setDueDate(value);
      return value ? `Hạn nộp: hết ngày ${formatDay(value)}.` : "Đã bỏ hạn nộp.";
    }, "Chưa lưu được hạn nộp. Vui lòng thử lại.");

  return (
    <li className="soft-card overflow-hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 p-5 text-left sm:px-6"
      >
        <span className="min-w-0 flex-1">
          <span className="block break-words font-bold text-slate-900">{item.title}</span>
          <span className="block text-sm text-slate-600">
            {item.lessonTitle}
            {item.sessionDate ? `, học ngày ${formatDay(item.sessionDate)}` : ""}
          </span>
          {due && (
            <span className={`block text-sm ${due.overdue ? "font-semibold text-red-700" : "text-slate-600"}`}>
              {due.text}
            </span>
          )}
        </span>
        <span className="shrink-0 text-right text-sm">
          {!item.hasQuestions ? (
            <span className="font-semibold text-amber-800">Chưa có câu hỏi</span>
          ) : item.assigned || item.submitted.length > 0 ? (
            <span className="font-semibold tabular-nums text-slate-900">
              Đã nộp {item.submitted.length}/{item.totalStudents}
            </span>
          ) : (
            <span className="text-slate-600">{item.sessionDate ? "Chưa tới buổi học" : "Chưa xếp lịch"}</span>
          )}
        </span>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="space-y-6 border-t border-border p-5 sm:px-6">
          {!item.hasQuestions && (
            <p className="text-sm text-slate-700">
              Học viên chưa làm được bài này. Hãy thêm câu hỏi trong nội dung khóa học.
            </p>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void saveDueDate(dueDate);
            }}
            className="flex flex-wrap items-end gap-3"
          >
            <label className="text-sm font-semibold text-slate-900">
              Hạn nộp
              <input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
                className="ui-field mt-1.5 block w-56 font-normal"
              />
            </label>
            <Button type="submit" variant="outline" disabled={busy || dueDate === (item.dueDate ?? "")}>
              Lưu hạn nộp
            </Button>
            {item.dueDate && (
              <Button type="button" variant="ghost" disabled={busy} onClick={() => void saveDueDate("")}>
                Bỏ hạn nộp
              </Button>
            )}
          </form>

          <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <div className="flex min-h-10 flex-wrap items-center justify-between gap-3">
              <h3 className="font-bold text-slate-900">Chưa nộp ({item.missing.length})</h3>
              {item.assigned && item.missing.length > 0 && (
                <Button size="sm" disabled={busy || toRemind.length === 0} onClick={() => void remind()}>
                  <BellRing className="h-[18px] w-[18px]" aria-hidden="true" />
                  {toRemind.length ? `Nhắc ${toRemind.length} học viên` : "Đã nhắc hôm nay"}
                </Button>
              )}
            </div>
            {item.missing.length > 0 ? (
              <ul className="mt-2 divide-y divide-border">
                {item.missing.map((student) => (
                  <li key={student.studentId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
                    <StudentLink classId={classId} student={student} />
                    <span className="text-sm text-slate-600">
                      {student.status === "in_progress" ? "Đang làm dở" : "Chưa làm"}
                      {student.remindedToday ? ", đã nhắc hôm nay" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-600">Cả lớp đã nộp bài này.</p>
            )}
          </div>

          {item.submitted.length > 0 && (
            <div>
              <h3 className="flex min-h-10 items-center font-bold text-slate-900">Đã nộp ({item.submitted.length})</h3>
              <ul className="mt-2 divide-y divide-border">
                {item.submitted.map((student) => (
                  <li key={student.studentId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2.5">
                    <StudentLink classId={classId} student={student} />
                    <span className="text-sm tabular-nums text-slate-600">
                      {student.score} điểm
                      {student.late ? <span className="font-semibold text-amber-800">, nộp trễ</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          </div>
        </div>
      )}
    </li>
  );
}

function StudentLink({ classId, student }: { classId: string; student: { studentId: string; fullName: string } }) {
  return (
    <Link
      href={TEACHER_ROUTES.STUDENT(classId, student.studentId)}
      className="font-medium text-slate-900 hover:text-primary-hover hover:underline"
    >
      {student.fullName}
    </Link>
  );
}
